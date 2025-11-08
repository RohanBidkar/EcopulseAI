import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface BillScannerProps {
  onDataExtracted: (data: { water?: number; electricity?: number; amount?: number }) => void;
}

const BillScanner = ({ onDataExtracted }: BillScannerProps) => {
  const [uploading, setUploading] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'water' | 'electricity') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${type}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('bills')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('bills')
        .getPublicUrl(fileName);

      const { data, error } = await supabase.functions.invoke('scan-bill', {
        body: { imageUrl: publicUrl, billType: type }
      });

      if (error) throw error;

      setScannedData({ ...scannedData, [type]: data });
      onDataExtracted(data);

      toast({
        title: "Bill scanned successfully!",
        description: `${type === 'water' ? 'Water' : 'Electricity'} usage: ${data.usage} ${type === 'water' ? 'L' : 'kWh'}`,
      });
    } catch (error: any) {
      toast({
        title: "Scan failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-primary" />
          <span>Scan Bills</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Upload water and electricity bills for automatic data extraction
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Water Bill</label>
            <div className="relative">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleFileUpload(e, 'water')}
                className="hidden"
                id="water-bill"
                disabled={uploading}
              />
              <label htmlFor="water-bill">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={uploading}
                  asChild
                >
                  <span>
                    {uploading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : scannedData?.water ? (
                      <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    {scannedData?.water ? 'Scanned' : 'Upload Water Bill'}
                  </span>
                </Button>
              </label>
            </div>
            {scannedData?.water && (
              <div className="text-xs text-muted-foreground">
                Usage: {scannedData.water.usage} L | Amount: ₹{scannedData.water.amount}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Electricity Bill</label>
            <div className="relative">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleFileUpload(e, 'electricity')}
                className="hidden"
                id="electricity-bill"
                disabled={uploading}
              />
              <label htmlFor="electricity-bill">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={uploading}
                  asChild
                >
                  <span>
                    {uploading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : scannedData?.electricity ? (
                      <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    {scannedData?.electricity ? 'Scanned' : 'Upload Electricity Bill'}
                  </span>
                </Button>
              </label>
            </div>
            {scannedData?.electricity && (
              <div className="text-xs text-muted-foreground">
                Usage: {scannedData.electricity.usage} kWh | Amount: ₹{scannedData.electricity.amount}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BillScanner;
