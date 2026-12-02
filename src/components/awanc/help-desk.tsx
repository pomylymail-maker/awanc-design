import { Link } from "@tanstack/react-router";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function HelpDesk() {
  return <TooltipProvider><Tooltip><TooltipTrigger asChild>
    <Button asChild size="icon" variant="outline" className="size-11 rounded-full text-muted-foreground">
      <Link to="/help" aria-label="Help and support"><MessagesSquare className="size-5" /></Link>
    </Button>
  </TooltipTrigger><TooltipContent>Help and support</TooltipContent></Tooltip></TooltipProvider>;
}