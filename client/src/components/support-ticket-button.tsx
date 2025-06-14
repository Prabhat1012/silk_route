import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageCircle } from "lucide-react";
import SupportTicketForm from "./support-ticket-form";

export default function SupportTicketButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="flex items-center gap-2 bg-white hover:bg-gray-50 border-gray-300"
        >
          <MessageCircle className="h-4 w-4" />
          Need Help?
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Support Center</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <SupportTicketForm />
        </div>
      </DialogContent>
    </Dialog>
  );
}