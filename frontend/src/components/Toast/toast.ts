import { createApp, defineComponent, h, ref, computed, TransitionGroup, onUnmounted } from 'vue';
import { notification } from 'ant-design-vue';

interface ToastConfig {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  description?: string;
  duration?: number;
  placement?: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'top' | 'bottom';
}

interface ToastInstance {
  id: string;
  config: ToastConfig;
  close: () => void;
}

const toasts = ref<ToastInstance[]>([]);
let toastId = 0;

function showToast(config: ToastConfig): ToastInstance {
  const id = `toast-${++toastId}`;
  
  const toast: ToastInstance = {
    id,
    config: {
      duration: 3000,
      placement: 'topRight',
      ...config
    },
    close: () => {
      removeToast(id);
    }
  };
  
  toasts.value.push(toast);
  
  if (toast.config.duration && toast.config.duration > 0) {
    setTimeout(() => {
      removeToast(id);
    }, toast.config.duration);
  }
  
  return toast;
}

function removeToast(id: string): void {
  const index = toasts.value.findIndex(t => t.id === id);
  if (index > -1) {
    toasts.value.splice(index, 1);
  }
}

function clearAll(): void {
  toasts.value = [];
}

export const toast = {
  success(message: string, description?: string): ToastInstance {
    return showToast({ type: 'success', message, description });
  },
  
  error(message: string, description?: string): ToastInstance {
    return showToast({ type: 'error', message, description, duration: 5000 });
  },
  
  warning(message: string, description?: string): ToastInstance {
    return showToast({ type: 'warning', message, description });
  },
  
  info(message: string, description?: string): ToastInstance {
    return showToast({ type: 'info', message, description });
  },
  
  loading(message: string = '加载中...'): ToastInstance {
    return showToast({ type: 'info', message, duration: 0 });
  },
  
  promise<T>(
    promise: Promise<T>,
    {
      loadingMessage = '加载中...',
      successMessage,
      errorMessage,
      duration = 3000
    }: {
      loadingMessage?: string;
      successMessage?: string;
      errorMessage?: string;
      duration?: number;
    }
  ): Promise<T> {
    const loadingToast = toast.loading(loadingMessage);
    
    return promise
      .then((result) => {
        loadingToast.close();
        if (successMessage) {
          toast.success(successMessage);
        }
        return result;
      })
      .catch((error) => {
        loadingToast.close();
        toast.error(errorMessage || error.message || '操作失败');
        throw error;
      });
  }
};

const ToastContainer = defineComponent({
  name: 'ToastContainer',
  setup() {
    const position = computed(() => {
      const activeToasts = toasts.value.filter(t => {
        const placement = t.config.placement || 'topRight';
        return placement.includes('top');
      });
      return activeToasts.length > 0 ? 'top' : 'bottom';
    });
    
    return () => {
      const topToasts = toasts.value.filter(t => {
        const placement = t.config.placement || 'topRight';
        return placement.includes('top');
      });
      
      const bottomToasts = toasts.value.filter(t => {
        const placement = t.config.placement || 'topRight';
        return placement.includes('bottom');
      });
      
      return h('div', { class: 'toast-container' }, [
        h(TransitionGroup, { name: 'toast-slide', tag: 'div', class: `toast-group toast-top ${position.value}` }, 
          topToasts.map(toast => h(ToastItem, { key: toast.id, config: toast.config, onClose: toast.close }))
        ),
        h(TransitionGroup, { name: 'toast-slide', tag: 'div', class: `toast-group toast-bottom ${position.value}` },
          bottomToasts.map(toast => h(ToastItem, { key: toast.id, config: toast.config, onClose: toast.close }))
        )
      ]);
    };
  }
});

const ToastItem = defineComponent({
  name: 'ToastItem',
  props: {
    config: { type: Object as () => ToastConfig, required: true },
    onClose: { type: Function as () => () => void, required: true }
  },
  setup(props) {
    const typeConfig = {
      success: { icon: '✅', bgColor: '#f6ffed', borderColor: '#b7eb8f', textColor: '#52c41a' },
      error: { icon: '❌', bgColor: '#fff2f0', borderColor: '#ffccc7', textColor: '#ff4d4f' },
      warning: { icon: '⚠️', bgColor: '#fffbe6', borderColor: '#ffe58f', textColor: '#faad14' },
      info: { icon: 'ℹ️', bgColor: '#e6f7ff', borderColor: '#91d5ff', textColor: '#1890ff' }
    };
    
    const config = computed(() => typeConfig[props.config.type]);
    
    return () => {
      const typeStyle = config.value;
      
      return h('div', {
        class: 'toast-item',
        style: {
          backgroundColor: typeStyle.bgColor,
          borderColor: typeStyle.borderColor,
          color: typeStyle.textColor
        },
        onClick: () => props.onClose()
      }, [
        h('span', { class: 'toast-icon' }, typeStyle.icon),
        h('div', { class: 'toast-content' }, [
          h('div', { class: 'toast-message' }, props.config.message),
          props.config.description 
            ? h('div', { class: 'toast-description' }, props.config.description)
            : null
        ]),
        h('button', {
          class: 'toast-close',
          onClick: (e: Event) => {
            e.stopPropagation();
            props.onClose();
          }
        }, '×')
      ]);
    };
  }
});

function installToast(app: any): void {
  app.component('ToastContainer', ToastContainer);
  app.config.globalProperties.$toast = toast;
}

export { ToastContainer, installToast, toasts, showToast, removeToast, clearAll };
export default toast;
