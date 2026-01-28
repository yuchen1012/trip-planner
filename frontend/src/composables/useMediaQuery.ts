import { ref, computed, onMounted, onUnmounted } from 'vue';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

export interface Breakpoints {
  xs: boolean;
  sm: boolean;
  md: boolean;
  lg: boolean;
  xl: boolean;
  xxl: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  current: Breakpoint;
}

const breakpointQueries: Record<Breakpoint, string> = {
  xs: '(max-width: 575px)',
  sm: '(min-width: 576px) and (max-width: 767px)',
  md: '(min-width: 768px) and (max-width: 991px)',
  lg: '(min-width: 992px) and (max-width: 1199px)',
  xl: '(min-width: 1200px) and (max-width: 1599px)',
  xxl: '(min-width: 1600px)'
};

const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];

export function useMediaQuery(query: string): boolean {
  const matches = ref(false);
  
  if (typeof window !== 'undefined') {
    const mediaQuery = window.matchMedia(query);
    matches.value = mediaQuery.matches;
    
    const handler = (event: MediaQueryListEvent) => {
      matches.value = event.matches;
    };
    
    mediaQuery.addEventListener('change', handler);
    
    onUnmounted(() => {
      mediaQuery.removeEventListener('change', handler);
    });
  }
  
  return computed(() => matches.value);
}

export function useBreakpoints(): Breakpoints {
  const screens = ref<Record<Breakpoint, boolean>>({
    xs: false,
    sm: false,
    md: false,
    lg: false,
    xl: false,
    xxl: false
  });
  
  const current = computed<Breakpoint>(() => {
    for (const bp of breakpointOrder) {
      if (screens.value[bp]) return bp;
    }
    return 'xs';
  });
  
  const isMobile = computed(() => screens.value.xs || screens.value.sm);
  const isTablet = computed(() => screens.value.md);
  const isDesktop = computed(() => screens.value.lg || screens.value.xl || screens.value.xxl);
  
  function updateScreens(): void {
    for (const [bp, query] of Object.entries(breakpointQueries)) {
      screens.value[bp as Breakpoint] = window.matchMedia(query).matches;
    }
  }
  
  onMounted(() => {
    updateScreens();
    
    for (const query of Object.values(breakpointQueries)) {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', updateScreens);
    }
  });
  
  return {
    ...screens.value,
    current,
    isMobile,
    isTablet,
    isDesktop
  };
}

export function useResponsiveValue<T>(values: Partial<Record<Breakpoint, T>>, defaultValue: T): T {
  const breakpoints = useBreakpoints();
  
  return computed(() => {
    for (const bp of breakpointOrder) {
      if (breakpoints[bp] && values[bp] !== undefined) {
        return values[bp]!;
      }
    }
    return defaultValue;
  });
}

export function useWindowSize() {
  const width = ref(typeof window !== 'undefined' ? window.innerWidth : 0);
  const height = ref(typeof window !== 'undefined' ? window.innerHeight : 0);
  
  function updateSize(): void {
    width.value = window.innerWidth;
    height.value = window.innerHeight;
  }
  
  onMounted(() => {
    window.addEventListener('resize', updateSize);
    updateSize();
  });
  
  onUnmounted(() => {
    window.removeEventListener('resize', updateSize);
  });
  
  return { width, height };
}

export function useScroll() {
  const scrollX = ref(0);
  const scrollY = ref(0);
  const maxScrollY = ref(0);
  const isScrolled = computed(() => scrollY.value > 10);
  const scrollDirection = ref<'up' | 'down' | null>(null);
  let lastScrollY = 0;
  
  function updateScroll(): void {
    scrollX.value = window.scrollX;
    scrollY.value = window.scrollY;
    maxScrollY.value = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    
    if (scrollY.value > lastScrollY) {
      scrollDirection.value = 'down';
    } else if (scrollY.value < lastScrollY) {
      scrollDirection.value = 'up';
    }
    lastScrollY = scrollY.value;
  }
  
  onMounted(() => {
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  });
  
  onUnmounted(() => {
    window.removeEventListener('scroll', updateScroll);
  });
  
  function scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  function scrollTo(y: number, behavior: ScrollBehavior = 'smooth'): void {
    window.scrollTo({ top: y, behavior });
  }
  
  return {
    scrollX,
    scrollY,
    maxScrollY,
    isScrolled,
    scrollDirection,
    scrollToTop,
    scrollTo
  };
}

export function useDebounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

export function useThrottle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number = 300
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const storedValue = ref<T>(defaultValue);
  
  if (typeof window !== 'undefined') {
    const item = localStorage.getItem(key);
    if (item) {
      try {
        storedValue.value = JSON.parse(item);
      } catch {
        storedValue.value = item as unknown as T;
      }
    }
  }
  
  function setValue(value: T): void {
    storedValue.value = value;
    localStorage.setItem(key, JSON.stringify(value));
  }
  
  function removeValue(): void {
    storedValue.value = defaultValue;
    localStorage.removeItem(key);
  }
  
  return { value: storedValue, setValue, removeValue };
}

export function useClipboard() {
  const copied = ref(false);
  
  async function copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
      return true;
    } catch {
      return false;
    }
  }
  
  return { copied, copy };
}

export function useClickOutside(
  elementRef: { value: HTMLElement | null },
  callback: () => void
) {
  function handleClick(event: MouseEvent): void {
    if (elementRef.value && !elementRef.value.contains(event.target as Node)) {
      callback();
    }
  }
  
  onMounted(() => {
    document.addEventListener('click', handleClick);
  });
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClick);
  });
}

export function useIntersectionObserver(
  elementRef: { value: HTMLElement | null },
  callback: (entry: IntersectionObserverEntry) => void,
  options: IntersectionObserverInit = {}
) {
  let observer: IntersectionObserver | null = null;
  
  onMounted(() => {
    if (elementRef.value) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => callback(entry));
      }, {
        threshold: 0.1,
        ...options
      });
      observer.observe(elementRef.value);
    }
  });
  
  onUnmounted(() => {
    if (observer) {
      observer.disconnect();
    }
  });
}
