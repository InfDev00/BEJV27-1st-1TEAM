import { useContext } from 'react'
import { ToastContext } from './toastContext'

// 사용법 : const { showToast } = useToast();  showToast('저장했어요')
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast 는 <ToastProvider> 안에서만 사용할 수 있어요')
  }
  return context
}
