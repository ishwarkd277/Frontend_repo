import React, { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function MainLayout({ children, title }: MainLayoutProps) {
  return (
    <div className="bg-background text-on-surface font-body-md antialiased min-h-screen flex">
      <Sidebar />
      <main className="md:pl-64 flex-1 flex flex-col min-h-screen transition-all duration-300">
        <Header title={title} />
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
