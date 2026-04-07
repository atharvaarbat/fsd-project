"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const FloatingActionButton = ({ onClick, label = "Add Vendor" }) => {
  return (
    <Button
      onClick={onClick}
      className="fixed bottom-8 right-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-40"
      size="lg"
    >
      <Plus className="h-5 w-5 mr-2" />
      {label}
    </Button>
  );
};

export default FloatingActionButton;