import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { 
  BarChart3, 
  Users, 
  Building, 
  Stethoscope, 
  TrendingUp,
  Filter,
  Download,
  Eye
} from "lucide-react";
import type { FacilitySubmission } from "@shared/schema";

interface DashboardFilters {
  location: string;
  partnership: string;
  services: string;
  dateRange: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [filters, setFilters] = useState<DashboardFilters>({
    location: "",
    partnership: "",
    services: "",
    dateRange: ""
  });

  const { data: submissions = [], isLoading } = useQuery<FacilitySubmission[]>({
    queryKey: ["/api/submissions"],
    enabled: !!user,
  });

  const filteredSubmissions = submissions.filter((submission: FacilitySubmission) => {
    if (filters.partnership && submission.partnership_interest !== filters.partnership) {
      return false;
    }
    if (filters.services && !submission.services?.includes(filters.services)) {
      return false;
    }
    // Add more filter logic as needed
    return true;
  });

  // Calculate KPIs
  const totalFacilities = submissions.length;
  const partnershipInterested = submissions.filter((s: FacilitySubmission) => 
    s.partnership_interest === "yes" || s.partnership_interest === "maybe"
  ).length;
  const hasUltrasound = submissions.filter((s: FacilitySubmission) => 
    s.has_ultrasound === true
  ).length;
  const offersTelehealth = submissions.filter((s: FacilitySubmission) => 
    s.has_telehealth === true
  ).length;

  const partnershipPercentage = totalFacilities > 0 ? Math.round((partnershipInterested / totalFacilities) * 100) : 0;
  const ultrasoundPercentage = totalFacilities > 0 ? Math.round((hasUltrasound / totalFacilities) * 100) : 0;
  const telehealthPercentage = totalFacilities > 0 ? Math.round((offersTelehealth / totalFacilities) * 100) : 0;

  const getPartnershipBadgeVariant = (interest: string) => {
    switch (interest) {
      case "yes": return "default";
      case "maybe": return "secondary";
      case "no": return "destructive";
      default: return "outline";
    }
  };

  const exportToCsv = () => {
    const csvHeaders = [
      "Facility Name",
      "Type",
      "Address", 
      "Contact Name",
      "Contact Phone",
      "Services",
      "Partnership Interest",
      "Student Name",
      "Date"
    ];

    const csvData = filteredSubmissions.map((submission: FacilitySubmission) => [
      submission.facility_name,
      submission.facility_type,
      submission.facility_address,
      submission.contact_name,
      submission.contact_phone,
      submission.services?.join("; ") || "",
      submission.partnership_interest,
      submission.student_name,
      new Date(submission.created_at || "").toLocaleDateString()
    ]);

    const csvContent = [csvHeaders, ...csvData]
      .map(row => row.map((cell: string) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `mamacare-submissions-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-4">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center">
              <BarChart3 className="w-8 h-8 mr-3 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Field data collection analytics and management
            </p>
          </div>
          <Button onClick={exportToCsv} data-testid="button-export-csv">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  Location
                </label>
                <Select 
                  value={filters.location} 
                  onValueChange={(value) => setFilters({...filters, location: value})}
                >
                  <SelectTrigger data-testid="select-filter-location">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Locations</SelectItem>
                    <SelectItem value="lagos">Lagos State</SelectItem>
                    <SelectItem value="abuja">Abuja FCT</SelectItem>
                    <SelectItem value="kano">Kano State</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  Partnership
                </label>
                <Select 
                  value={filters.partnership} 
                  onValueChange={(value) => setFilters({...filters, partnership: value})}
                >
                  <SelectTrigger data-testid="select-filter-partnership">
                    <SelectValue placeholder="All Responses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Responses</SelectItem>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="maybe">Maybe</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  Services
                </label>
                <Select 
                  value={filters.services} 
                  onValueChange={(value) => setFilters({...filters, services: value})}
                >
                  <SelectTrigger data-testid="select-filter-services">
                    <SelectValue placeholder="All Services" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Services</SelectItem>
                    <SelectItem value="prenatal">Prenatal Care</SelectItem>
                    <SelectItem value="emergency">Emergency Care</SelectItem>
                    <SelectItem value="surgery">Surgery/OB Procedures</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  Date Range
                </label>
                <Input 
                  type="date" 
                  value={filters.dateRange}
                  onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
                  data-testid="input-filter-date"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building className="w-8 h-8 text-primary" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-foreground" data-testid="kpi-facilities-visited">
                    {totalFacilities}
                  </div>
                  <div className="text-sm text-muted-foreground">Facilities Visited</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-green-600" data-testid="kpi-partnership-interest">
                    {partnershipPercentage}%
                  </div>
                  <div className="text-sm text-muted-foreground">Partnership Interest</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Stethoscope className="w-8 h-8 text-secondary" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-secondary" data-testid="kpi-has-ultrasound">
                    {ultrasoundPercentage}%
                  </div>
                  <div className="text-sm text-muted-foreground">Has Ultrasound</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8 text-accent" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-accent" data-testid="kpi-offers-telehealth">
                    {telehealthPercentage}%
                  </div>
                  <div className="text-sm text-muted-foreground">Offers Telehealth</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Submissions</CardTitle>
            <div className="text-sm text-muted-foreground">
              Showing {filteredSubmissions.length} of {totalFacilities} submissions
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Facility</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Partnership</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.map((submission: FacilitySubmission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">
                        {submission.facility_name}
                      </TableCell>
                      <TableCell>{submission.facility_type}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {submission.facility_address}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={getPartnershipBadgeVariant(submission.partnership_interest)}
                          data-testid={`badge-partnership-${submission.partnership_interest}`}
                        >
                          {submission.partnership_interest}
                        </Badge>
                      </TableCell>
                      <TableCell>{submission.student_name}</TableCell>
                      <TableCell>
                        {submission.created_at ? 
                          new Date(submission.created_at).toLocaleDateString() : 
                          'N/A'
                        }
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            const shareLink = `${window.location.origin}/share/${submission.id}`;
                            navigator.clipboard.writeText(shareLink);
                          }}
                          data-testid={`button-view-${submission.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {filteredSubmissions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No submissions found matching the current filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
