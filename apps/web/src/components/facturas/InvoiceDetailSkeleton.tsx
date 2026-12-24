import { Skeleton } from '@/components/ui/skeleton';

export function InvoiceDetailSkeleton() {
  return (
    <div className="flex flex-col lg:h-[calc(100vh-64px)]">
      <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-b shrink-0">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-5 w-32" />
        </div>
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>
      <div className="flex flex-col lg:flex-row lg:flex-1 lg:overflow-hidden">
        <div className="w-full lg:w-[60%] px-3 py-5 sm:p-6 space-y-4 lg:border-r">
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <div className="w-full h-[32rem] lg:w-[40%] lg:h-auto p-4">
          <Skeleton className="h-full w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
