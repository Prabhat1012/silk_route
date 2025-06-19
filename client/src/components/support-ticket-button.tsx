import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Plus, List } from "lucide-react";
import SupportTicketForm from "./support-ticket-form";
import SupportTicketList from "./support-ticket-list";

export default function SupportTicketButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="flex items-center gap-2 bg-white hover:bg-purple-50 border-purple-200 hover:border-purple-300 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300"
        >
          <MessageCircle className="h-4 w-4" />
          Need Help?
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Support Center</DialogTitle>
          <DialogDescription>
            Create new support tickets or view your existing requests
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Ticket
              </TabsTrigger>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                My Tickets
              </TabsTrigger>
            </TabsList>
            <TabsContent value="create" className="mt-6">
              <SupportTicketForm />
            </TabsContent>
            <TabsContent value="list" className="mt-6">
              <SupportTicketList />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}