import json

from hello_agents import SimpleAgent, Config
from hello_agents.tools import MCPTool

from backend.app.agents.prompt import ATTRACTION_AGENT_PROMPT, WEATHER_AGENT_PROMPT, HOTEL_AGENT_PROMPT, \
    PLANNER_AGENT_PROMPT
from backend.app.config import get_settings
from backend.app.models.schemas import TripRequest, TripPlan, DayPlan, Attraction, Location, Meal
from backend.app.services.llm_service import get_llm

_multi_agent_planner = None


class MultiAgentTripPanner:
    def __init__(self):
        print("🔄开始初始化多智能体旅行规划系统...")

        try:
            settings = get_settings()
            self.llm = get_llm()

            # 创建MCP工具
            print("🔄开始初始化MCP工具...")
            self.amap_tool = MCPTool(
                name="amap",
                description="高德地图服务",
                server_command=["uvx", "amap-mcp-server"],
                env={"AMAP_MAPS_API_KEY": settings.amap_api_key},
                auto_expand=True
            )

            # 景点搜索Agent
            print("- 创建搜索景点Agent...")
            self.attraction_agent = SimpleAgent(
                name="景点搜索专家",
                llm=self.llm,
                system_prompt=ATTRACTION_AGENT_PROMPT
            )
            self.attraction_agent.add_tool(self.amap_tool)

            # 天气查询Agent
            print("- 创建天气查询Agent...")
            self.weather_agent = SimpleAgent(
                name="天气查询专家",
                llm=self.llm,
                system_prompt=WEATHER_AGENT_PROMPT
            )
            self.weather_agent.add_tool(self.amap_tool)

            # 酒店推荐Agent
            print("- 创建酒店推荐Agent...")
            self.hotel_agent = SimpleAgent(
                name="酒店推荐专家",
                llm=self.llm,
                system_prompt=HOTEL_AGENT_PROMPT
            )
            self.hotel_agent.add_tool(self.amap_tool)

            # 行程规划Agent
            print("- 创建行程规划Agent...")
            self.planner_agent = SimpleAgent(
                name="行程规划专家",
                llm=self.llm,
                config=Config(temperature=0),
                system_prompt=PLANNER_AGENT_PROMPT
            )

            print(f"✅ 多智能体系统初始化成功")
            print(f"   景点搜索Agent: {len(self.attraction_agent.list_tools())} 个工具")
            print(f"   天气查询Agent: {len(self.weather_agent.list_tools())} 个工具")
            print(f"   酒店推荐Agent: {len(self.hotel_agent.list_tools())} 个工具")
        except Exception as e:
            print(f"❌ 多智能体系统初始化失败: {str(e)}")
            import traceback
            traceback.print_exc()
            raise


    def plan_trip(self, request: TripRequest) -> TripPlan:
        try:
            print(f"\n{'=' * 60}")
            print(f"🌍 开始规划行程...")
            print(f"目的地: {request.city}")
            print(f"日期: {request.start_date} - {request.end_date}")
            print(f"天数: {request.travel_days}天")
            print(f"偏好: {', '.join(request.preferences) if request.preferences else '无'}")
            print(f"{'=' * 60}\n")

            # step1: 景点Agent搜索城市的景点
            print(" Step1: 搜索景点...")
            attraction_query = self._build_attraction_query(request)
            attraction_response = self.attraction_agent.run(attraction_query)
            print(f"  景点搜索结果: {attraction_response[:200]}...\n")

            # step2: 天气Agent获取城市的天气信息
            print(" Step2: 获取天气信息...")
            weather_query = f"请查询{request.city}的天气信息"
            weather_response = self.weather_agent.run(weather_query)
            print(f"  天气信息: {weather_response[:200]}...\n")

            # step3: 酒店推荐Agent搜索酒店
            print(" Step3: 搜索酒店...")
            hotel_query = f"请搜索{request.city}的{request.accommodation}酒店"
            hotel_response = self.hotel_agent.run(hotel_query)
            print(f"  酒店搜索结果: {hotel_response[:200]}...\n")

            # step4: 行程规划Agent整合信息生成计划
            print(" Step4: 整合信息生成计划...")
            planner_query = self._build_plan_query(request, attraction_response, weather_response, hotel_response)
            plan_response = self.planner_agent.run(planner_query)
            print(f"  行程规划结果: {plan_response[:300]}...\n")

            # final 解析最终计划
            trip_plan = self._parse_response(plan_response,request)
            print(f"{'=' * 60}")
            print(f"✅ 旅行计划生成完成!")
            print(f"{'=' * 60}\n")

            return trip_plan
        except Exception as e:
            print(f"❌ 生成旅行计划失败: {str(e)}")
            import traceback
            traceback.print_exc()
            return self._create_fallback_plan(request)


    def _build_attraction_query(self, request: TripRequest) -> str:
        keywords = []
        if request.preferences:
            keywords = request.preferences[0]
        else:
            keywords = ["景点"]

        query = f"请使用amap_maps_text_search工具搜索{request.city}的{keywords}相关景点。\n[TOOL_CALL:amap_maps_text_search:keywords={keywords},city={request.city}]"
        return query


    def _build_plan_query(self, request: TripRequest, attractions: str, weather: str, hotels: str = "") -> str:
        query = f"""请根据以下信息生成{request.city}的{request.travel_days}天旅游计划：
    **基本信息:**
    - 城市:{request.city}
    - 日期:{request.start_date} - {request.end_date}
    - 天数:{request.travel_days}天
    - 交通方式:{request.transportation}
    - 住宿:{request.accommodation}
    - 偏好:{', '.join(request.preferences) if request.preferences else '无'}
    
    **景点信息:**
    {attractions}
    
    **天气信息:**
    {weather}
    
    **酒店信息:**
    {hotels}
    
    **要求:**
    1、每天安排2-3个景点
    2、每天必须包含早中晚三餐
    3、每天推荐一个具体的酒店(从酒店信息中选择)
    4、考虑景点之间的距离和最佳交通方式
    5、返回完整的JSON格式数据,且严格按照要求的JSON格式返回
    6、景点的经纬度坐标要真实准确
                """
        if request.free_text_input:
            query += f"\n**额外要求**: {request.free_text_input}**"
        return query


    def _parse_response(self, response: str, request: TripRequest) -> TripPlan:
        try:
            if "```json" in response:
                json_start = response.find("```json") + 7
                json_end = response.find("```", json_start)
                json_str = response[json_start:json_end].strip()
            elif "```" in response:
                json_start = response.find("```") + 3
                json_end = response.find("```", json_start)
                json_str = response[json_start:json_end].strip()
            elif "{" in response and "}" in response:
                json_str = response.find("{")
                json_end = response.rfind("}") + 1
                json_str = response[json_str:json_end].strip()
            else:
                raise ValueError("No JSON found in response")

            print(f"\n**解析响应**:\n{json_str}\n")
            data = json.loads(json_str)

            print(f"\n**JSON解析完成，转为TripPlan**:\n")
            trip_plan = TripPlan(**data)
            return trip_plan
        except Exception as e:
            print(f"⚠️  解析响应失败: {str(e)}")
            print(f"   将使用备用方案生成计划")
            return self._create_fallback_plan(request)


    def _create_fallback_plan(self, request: TripRequest) -> TripPlan:
        """创建备用计划(当Agent失败时)"""
        from datetime import datetime, timedelta

        # 解析日期
        start_date = datetime.strptime(request.start_date, "%Y-%m-%d")

        # 创建每日行程
        days = []
        for i in range(request.travel_days):
            current_date = start_date + timedelta(days=i)

            day_plan = DayPlan(
                date=current_date.strftime("%Y-%m-%d"),
                day_index=i,
                description=f"第{i + 1}天行程",
                transportation=request.transportation,
                accommodation=request.accommodation,
                attractions=[
                    Attraction(
                        name=f"{request.city}景点{j + 1}",
                        address=f"{request.city}市",
                        location=Location(longitude=116.4 + i * 0.01 + j * 0.005, latitude=39.9 + i * 0.01 + j * 0.005),
                        visit_duration=120,
                        description=f"这是{request.city}的著名景点",
                        category="景点"
                    )
                    for j in range(2)
                ],
                meals=[
                    Meal(type="breakfast", name=f"第{i + 1}天早餐", description="当地特色早餐"),
                    Meal(type="lunch", name=f"第{i + 1}天午餐", description="午餐推荐"),
                    Meal(type="dinner", name=f"第{i + 1}天晚餐", description="晚餐推荐")
                ]
            )
            days.append(day_plan)

        return TripPlan(
            city=request.city,
            start_date=request.start_date,
            end_date=request.end_date,
            days=days,
            weather_info=[],
            overall_suggestions=f"这是为您规划的{request.city}{request.travel_days}日游行程,建议提前查看各景点的开放时间。"
        )


def get_trip_planner_agent() -> MultiAgentTripPanner:
    global _multi_agent_planner

    if _multi_agent_planner is None:
        _multi_agent_planner = MultiAgentTripPanner()
    return _multi_agent_planner
