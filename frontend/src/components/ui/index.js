// Componentes compartidos de UX (issue A1). Importar desde aquí:
// import { SkeletonCards, EmptyState, AsyncContent, Pagination, useToast } from '../components/ui'
export { Skeleton, SkeletonText, SkeletonCards, SkeletonList } from './Skeleton.jsx'
export { EmptyState, ErrorState, AsyncContent } from './States.jsx'
export { Pagination } from './Pagination.jsx'
export { ConfirmDialog } from './ConfirmDialog.jsx'
export { ToastProvider } from './ToastProvider.jsx'
export { useToast } from './toastContext.js'
export { getErrorMessage } from './errorMessages.js'
