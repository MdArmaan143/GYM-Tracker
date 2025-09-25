import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Construction, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ComingSoon() {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-center min-h-[70vh] p-6">
      <Card className="w-full max-w-md text-center shadow-card">
        <CardContent className="pt-8 pb-10">
          <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-muted flex items-center justify-center">
            <Construction className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold mb-2">Coming soon</h1>
          <p className="text-muted-foreground mb-6">We're building this feature. Check back shortly.</p>
          <div className="flex items-center justify-center gap-3">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go back
            </Button>
            <Button onClick={() => navigate("/")}>Go to Dashboard</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
