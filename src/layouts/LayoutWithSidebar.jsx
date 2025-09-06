import React from "react";
import { Outlet } from "react-router-dom";
import SidebarCategories from "../components/Sidebar/SidebarCategories";
import AdsSidebar from "../components/Sidebar/AdsSidebar";

const LayoutWithSidebar = () => {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-9 ">
        
        <div className="hidden md:block ">
          <SidebarCategories />
        </div>

        <main className="w-full lg:w-3/4">
          <Outlet />
        </main>

        <AdsSidebar />
      </div>
    </div>
  );
};

export default LayoutWithSidebar;

