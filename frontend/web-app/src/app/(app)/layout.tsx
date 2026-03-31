import { Navigation } from '@/components/navigation';
import { Toaster } from '@/components/ui/toaster';

/**
 * App layout - includes navigation for authenticated routes
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">{children}</main>
      <Toaster />
    </div>
  );
}
