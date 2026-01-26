from typing import List

from hello_agents.tools import MCPTool

from backend.app.config import get_settings
from backend.app.models.schemas import POIInfo

_amap_mcp_tool = None


def get_amap_mcp_tool() -> MCPTool:
    global _amap_mcp_tool

    if _amap_mcp_tool is None:
        settings = get_settings()

        if not settings.amap_api_key:
            raise ValueError("AMAP_API_KEY is not set")

        _amap_mcp_tool = MCPTool(
            name="amap",
            description="高德地图服务,支持POI搜索、路线规划、天气查询等功能",
            server_command=["uvx", "amap-mcp-server"],
            env={"AMAP_MAPS_API_KEY": settings.amap_api_key},
            auto_expand=True
        )

        print(f"✅高德地图MCP工具初始化成功")
        print(f"工具数量: {len(_amap_mcp_tool._available_tools)}")

        if _amap_mcp_tool._available_tools:
            print(f"工具列表:")
            for tool in _amap_mcp_tool._available_tools[:5]:
                print(f"  - {tool.get('name', 'unknown')}")
            if len(_amap_mcp_tool._available_tools) > 5:
                print(f"     ... 还有 {len(_amap_mcp_tool._available_tools) - 5} 个工具")
    return _amap_mcp_tool


class AmapService:
    def __init__(self):
        self.mcp_tool = get_amap_mcp_tool()

    def search_poi(self, keywords: str, city: str, citylimit: bool = True) -> List[POIInfo]:
        """
        搜索POI

        Args:
            keywords: 搜索关键词
            city: 城市
            citylimit: 是否限制在城市范围内

        Returns:
            POI信息列表
        """
        try:
            result = self.mcp_tool.run({
                "action": "call_tool",
                "tool_name": "maps_text_search",
                "arguments": {
                    "keywords": keywords,
                    "city": city,
                    "citylimit": str(citylimit).lower()
                }
            })
            # 解析结果
            # 注意: MCP工具返回的是字符串,需要解析
            # 这里简化处理,实际应该解析JSON
            print(f"POI搜索结果: {result[:200]}...")  # 打印前200字符
            # TODO: 解析实际的POI数据
            return []

        except Exception as e:
            print(f"❌ POI搜索失败: {str(e)}")
            return []
