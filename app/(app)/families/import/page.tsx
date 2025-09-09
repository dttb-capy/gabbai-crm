"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface FamilyImportData {
  familyName: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  homePhone?: string;
  email?: string;
  status?: string;
}

export default function ImportFamiliesPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<FamilyImportData[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: number;
    failed: number;
    errors: string[];
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseFile(selectedFile);
    }
  };

  const parseFile = (file: File) => {
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const data = results.data as any[];
        const mapped: FamilyImportData[] = data
          .filter((row) => row.familyName || row["Family Name"]) // Filter empty rows
          .map((row) => ({
            familyName: row.familyName || row["Family Name"] || "",
            addressLine1: row.addressLine1 || row["Address Line 1"] || "",
            addressLine2: row.addressLine2 || row["Address Line 2"] || "",
            city: row.city || row["City"] || "",
            state: row.state || row["State"] || "",
            zipCode: row.zipCode || row["ZIP Code"] || row["Zip"] || "",
            homePhone: row.homePhone || row["Home Phone"] || row["Phone"] || "",
            email: row.email || row["Email"] || "",
            status: row.status || row["Status"] || "active",
          }));
        setPreview(mapped.slice(0, 5)); // Show first 5 rows as preview
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        alert("Failed to parse CSV file. Please check the format.");
      },
    });
  };

  const handleImport = async () => {
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        const data = results.data as any[];
        const families: FamilyImportData[] = data
          .filter((row) => row.familyName || row["Family Name"])
          .map((row) => ({
            familyName: row.familyName || row["Family Name"] || "",
            addressLine1: row.addressLine1 || row["Address Line 1"] || "",
            addressLine2: row.addressLine2 || row["Address Line 2"] || "",
            city: row.city || row["City"] || "",
            state: row.state || row["State"] || "",
            zipCode: row.zipCode || row["ZIP Code"] || row["Zip"] || "",
            homePhone: row.homePhone || row["Home Phone"] || row["Phone"] || "",
            email: row.email || row["Email"] || "",
            status: row.status || row["Status"] || "active",
          }));

        let success = 0;
        let failed = 0;
        const errors: string[] = [];

        for (const family of families) {
          try {
            const response = await fetch("/api/families", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(family),
            });

            if (response.ok) {
              success++;
            } else {
              failed++;
              errors.push(`Failed to import ${family.familyName}`);
            }
          } catch (error) {
            failed++;
            errors.push(`Error importing ${family.familyName}: ${error}`);
          }
        }

        setImportResults({ success, failed, errors });
        setIsImporting(false);

        if (failed === 0) {
          setTimeout(() => {
            router.push("/families");
            router.refresh();
          }, 2000);
        }
      },
    });
  };

  const downloadTemplate = () => {
    const template = `Family Name,Address Line 1,Address Line 2,City,State,ZIP Code,Home Phone,Email,Status
Smith Family,123 Main St,Apt 4B,New York,NY,10001,(555) 123-4567,smith@example.com,active
Johnson Family,456 Oak Ave,,Los Angeles,CA,90001,(555) 987-6543,johnson@example.com,active`;
    
    const blob = new Blob([template], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "families_import_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Import Families</h1>
        <p className="text-muted-foreground mt-2">
          Upload a CSV file to import multiple families at once
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>
            Select a CSV file with family information to import
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Button onClick={downloadTemplate} variant="outline">
              Download CSV Template
            </Button>
          </div>
          
          <div>
            <Label htmlFor="csv-file">Choose CSV File</Label>
            <Input
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="mt-2"
            />
          </div>

          {preview.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Preview (First 5 rows)</h3>
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Family Name</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>State</TableHead>
                      <TableHead>Email</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {preview.map((family, index) => (
                      <TableRow key={index}>
                        <TableCell>{family.familyName}</TableCell>
                        <TableCell>{family.addressLine1}</TableCell>
                        <TableCell>{family.city}</TableCell>
                        <TableCell>{family.state}</TableCell>
                        <TableCell>{family.email}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {importResults && (
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Import Results</h3>
              <p className="text-green-600">Successfully imported: {importResults.success}</p>
              {importResults.failed > 0 && (
                <>
                  <p className="text-red-600">Failed: {importResults.failed}</p>
                  {importResults.errors.length > 0 && (
                    <ul className="mt-2 text-sm text-red-600">
                      {importResults.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

          <div className="flex gap-4">
            <Button
              onClick={handleImport}
              disabled={!file || isImporting}
            >
              {isImporting ? "Importing..." : "Import Families"}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/families">Cancel</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}