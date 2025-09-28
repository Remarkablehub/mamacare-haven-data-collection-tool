import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/contexts/language-context";
import { useAuth } from "@/contexts/auth-context";
import { offlineStorage } from "@/lib/offline-storage";
import { MultiStepForm } from "@/components/ui/multi-step-form";
import { 
  Stethoscope, 
  MapPin, 
  Camera, 
  Users, 
  Phone, 
  Handshake,
  FileSignature,
  Heart,
  Wifi,
  WifiOff,
  Upload,
  Save,
  FileText
} from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  studentName: z.string().min(1, "Student name is required"),
  studentId: z.string().optional(),
  hasConsent: z.boolean().refine(val => val === true, "Consent is required"),
  facilityName: z.string().min(1, "Facility name is required"),
  facilityType: z.string().min(1, "Facility type is required"),
  facilityAddress: z.string().min(1, "Facility address is required"),
  gps: z.object({
    lat: z.number(),
    lon: z.number()
  }).optional(),
  contactName: z.string().min(1, "Contact name is required"),
  contactRole: z.string().optional(),
  contactPhone: z.string().min(1, "Contact phone is required"),
  contactEmail: z.string().email().optional().or(z.literal("")),
  preferredLanguage: z.string().optional(),
  services: z.array(z.string()).min(1, "At least one service must be selected"),
  servicesOther: z.string().optional(),
  hasTelehealth: z.boolean().optional(),
  hasEHR: z.boolean().optional(),
  hasUltrasound: z.boolean().optional(),
  hasPharmacy: z.boolean().optional(),
  hasFibroidTreatment: z.boolean().optional(),
  hasMentalHealth: z.boolean().optional(),
  monthlyPatients: z.number().min(0).optional(),
  hasDigitalPlatforms: z.boolean().optional(),
  digitalPlatforms: z.string().optional(),
  partnershipInterest: z.enum(["yes", "no", "maybe"]),
  collaborationTypes: z.array(z.string()).optional(),
  researchParticipation: z.boolean().optional(),
  currentChallenges: z.string().optional(),
  additionalComments: z.string().optional(),
  authorizedSignature: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

// Step Components
function StudentIdentificationStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Users className="w-5 h-5 mr-2 text-secondary" />
          {t("studentInfo")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="studentName">{t("studentName")} *</Label>
            <Input
              id="studentName"
              value={data.studentName || ""}
              onChange={(e) => onDataChange({ studentName: e.target.value })}
              placeholder="Enter your full name"
              data-testid="input-student-name"
            />
          </div>
          <div>
            <Label htmlFor="studentId">{t("studentId")}</Label>
            <Input
              id="studentId"
              value={data.studentId || ""}
              onChange={(e) => onDataChange({ studentId: e.target.value })}
              placeholder="Optional student code"
              data-testid="input-student-id"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ConsentStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();
  
  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Handshake className="w-5 h-5 mr-2 text-primary" />
          Introduction & Consent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-card rounded-md border">
          <p className="text-sm text-muted-foreground">
            "Hello — my name is {data.studentName || '[student_name]'} from AIGV / MamaCare Haven. We are doing a short, 6–10 minute survey of maternity and women's health services in this area to map service availability and explore collaboration. May I ask a few questions and take photos of the facility exterior/reception (we will not photograph patients)?"
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="consent"
            checked={data.hasConsent || false}
            onCheckedChange={(checked) => onDataChange({ hasConsent: checked as boolean })}
            data-testid="checkbox-consent"
          />
          <Label htmlFor="consent">
            Consent received to proceed with questionnaire
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}

function FacilityInformationStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();
  const [photos, setPhotos] = useState<File[]>([]);
  const [gpsCoordinates, setGpsCoordinates] = useState<{lat: number, lon: number} | null>(null);

  const captureGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          setGpsCoordinates(coords);
          onDataChange({ gps: coords });
        },
        (error) => {
          console.error("GPS capture failed:", error);
          alert("Unable to capture GPS location. Please check permissions.");
        }
      );
    } else {
      alert("GPS not supported on this device.");
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newPhotos = [...photos, ...files];
    setPhotos(newPhotos);

    // Store photos offline
    for (const file of files) {
      await offlineStorage.storePhoto(file);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Stethoscope className="w-5 h-5 mr-2 text-secondary" />
          {t("facilityInfo")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="facilityName">1. {t("facilityName")} *</Label>
          <Input
            id="facilityName"
            value={data.facilityName || ""}
            onChange={(e) => onDataChange({ facilityName: e.target.value })}
            placeholder="Enter facility name"
            data-testid="input-facility-name"
          />
        </div>

        <div>
          <Label htmlFor="facilityType">2. {t("facilityType")} *</Label>
          <Select 
            value={data.facilityType || ""} 
            onValueChange={(value) => onDataChange({ facilityType: value })}
          >
            <SelectTrigger data-testid="select-facility-type">
              <SelectValue placeholder="Select facility type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="obgyn-clinic">OB/GYN specialist clinic</SelectItem>
              <SelectItem value="maternity-clinic">Maternity clinic / center</SelectItem>
              <SelectItem value="general-hospital">General hospital</SelectItem>
              <SelectItem value="fertility-center">Fertility centre</SelectItem>
              <SelectItem value="laboratory">Laboratory</SelectItem>
              <SelectItem value="pharmacy">Pharmacy</SelectItem>
              <SelectItem value="other">Other (specify)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="facilityAddress">3. {t("facilityAddress")} *</Label>
          <Textarea
            id="facilityAddress"
            value={data.facilityAddress || ""}
            onChange={(e) => onDataChange({ facilityAddress: e.target.value })}
            placeholder="Enter complete physical address"
            rows={3}
            data-testid="textarea-facility-address"
          />
        </div>

        <div>
          <Label>4. GPS Location</Label>
          <div className="flex items-center space-x-3">
            <Button
              type="button"
              onClick={captureGPS}
              className="flex items-center space-x-2"
              data-testid="button-capture-gps"
            >
              <MapPin className="w-4 h-4" />
              {t("captureGPS")}
            </Button>
            <span className="text-sm text-muted-foreground">
              {gpsCoordinates ? 
                `${gpsCoordinates.lat.toFixed(6)}, ${gpsCoordinates.lon.toFixed(6)}` : 
                "Not captured"
              }
            </span>
          </div>
        </div>

        <div>
          <Label>5. Facility Photos</Label>
          <div className="border-2 border-dashed border-border rounded-md p-4">
            <div className="text-center">
              <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground mb-3">
                Take photos of reception, exterior, equipment (avoid patient faces)
              </p>
              <input
                type="file"
                id="photoUpload"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
                data-testid="input-photo-upload"
              />
              <Button
                type="button"
                onClick={() => document.getElementById('photoUpload')?.click()}
                variant="secondary"
              >
                <Camera className="w-4 h-4 mr-2" />
                {t("addPhotos")}
              </Button>
            </div>
            
            {photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Facility photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-md"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity rounded-md flex items-center justify-center">
                      <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                        {photo.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {photos.length > 0 && (
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{photos.length} photos captured • Stored offline</span>
                <span>Will sync when online</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ContactDetailsStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Phone className="w-5 h-5 mr-2 text-secondary" />
          {t("contactDetails")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="contactName">6. {t("contactName")} *</Label>
            <Input
              id="contactName"
              value={data.contactName || ""}
              onChange={(e) => onDataChange({ contactName: e.target.value })}
              placeholder="Contact person name"
              data-testid="input-contact-name"
            />
          </div>

          <div>
            <Label htmlFor="contactRole">7. {t("contactRole")}</Label>
            <Input
              id="contactRole"
              value={data.contactRole || ""}
              onChange={(e) => onDataChange({ contactRole: e.target.value })}
              placeholder="e.g., Head Nurse, Director"
              data-testid="input-contact-role"
            />
          </div>

          <div>
            <Label htmlFor="contactPhone">8. {t("contactPhone")} *</Label>
            <Input
              id="contactPhone"
              type="tel"
              value={data.contactPhone || ""}
              onChange={(e) => onDataChange({ contactPhone: e.target.value })}
              placeholder="+234 xxx xxx xxxx"
              data-testid="input-contact-phone"
            />
          </div>

          <div>
            <Label htmlFor="contactEmail">9. {t("contactEmail")}</Label>
            <Input
              id="contactEmail"
              type="email"
              value={data.contactEmail || ""}
              onChange={(e) => onDataChange({ contactEmail: e.target.value })}
              placeholder="contact@facility.com"
              data-testid="input-contact-email"
            />
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="preferredLanguage">10. {t("preferredLanguage")}</Label>
            <Select 
              value={data.preferredLanguage || ""} 
              onValueChange={(value) => onDataChange({ preferredLanguage: value })}
            >
              <SelectTrigger data-testid="select-preferred-language">
                <SelectValue placeholder="Select preferred language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">{t("english")}</SelectItem>
                <SelectItem value="yoruba">{t("yoruba")}</SelectItem>
                <SelectItem value="igbo">{t("igbo")}</SelectItem>
                <SelectItem value="hausa">{t("hausa")}</SelectItem>
                <SelectItem value="french">{t("french")}</SelectItem>
                <SelectItem value="other">{t("other")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ServicesStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();
  const [selectedServices, setSelectedServices] = useState<string[]>(data.services || []);

  const serviceOptions = [
    { id: "prenatal", label: "Prenatal care" },
    { id: "postnatal", label: "Postnatal/postpartum care" },
    { id: "emergency", label: "Emergency maternal care" },
    { id: "surgery", label: "Surgery/obstetric procedures" },
    { id: "familyPlanning", label: "Family planning/SRH services" },
    { id: "diagnosis", label: "Disease diagnosis & treatment" },
    { id: "fertility", label: "Fertility services (IVF)" },
    { id: "counseling", label: "Counseling/mental health support" },
  ];

  const handleServiceChange = (serviceId: string, checked: boolean) => {
    let newServices = [...selectedServices];
    if (checked) {
      newServices.push(serviceId);
    } else {
      newServices = newServices.filter(s => s !== serviceId);
    }
    setSelectedServices(newServices);
    onDataChange({ services: newServices });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Stethoscope className="w-5 h-5 mr-2 text-secondary" />
          {t("servicesCapabilities")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label className="text-sm font-medium mb-3 block">11. {t("servicesOffered")} (select all that apply) *</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {serviceOptions.map((service) => (
              <div key={service.id} className="flex items-center space-x-2">
                <Checkbox
                  id={service.id}
                  checked={selectedServices.includes(service.id)}
                  onCheckedChange={(checked) => handleServiceChange(service.id, checked as boolean)}
                  data-testid={`checkbox-service-${service.id}`}
                />
                <Label htmlFor={service.id} className="text-sm cursor-pointer">
                  {service.label}
                </Label>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Input
              placeholder="Other services (specify)"
              value={data.servicesOther || ""}
              onChange={(e) => onDataChange({ servicesOther: e.target.value })}
              data-testid="input-services-other"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label>12. Telehealth/Remote Consultations</Label>
            <Select 
              value={data.hasTelehealth?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasTelehealth: value === "true" })}
            >
              <SelectTrigger data-testid="select-telehealth">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>13. Electronic Health Records (EHR)</Label>
            <Select 
              value={data.hasEHR?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasEHR: value === "true" })}
            >
              <SelectTrigger data-testid="select-ehr">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>14. Ultrasound Available On-site</Label>
            <Select 
              value={data.hasUltrasound?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasUltrasound: value === "true" })}
            >
              <SelectTrigger data-testid="select-ultrasound">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>15. Pharmacy On-site</Label>
            <Select 
              value={data.hasPharmacy?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasPharmacy: value === "true" })}
            >
              <SelectTrigger data-testid="select-pharmacy">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>16. Fibroid Management/Treatment</Label>
            <Select 
              value={data.hasFibroidTreatment?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasFibroidTreatment: value === "true" })}
            >
              <SelectTrigger data-testid="select-fibroid-treatment">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>17. Mental Health Support</Label>
            <Select 
              value={data.hasMentalHealth?.toString() || ""} 
              onValueChange={(value) => onDataChange({ hasMentalHealth: value === "true" })}
            >
              <SelectTrigger data-testid="select-mental-health">
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="monthlyPatients">18. {t("monthlyPatients")} *</Label>
          <Input
            id="monthlyPatients"
            type="number"
            value={data.monthlyPatients || ""}
            onChange={(e) => onDataChange({ monthlyPatients: parseInt(e.target.value) || 0 })}
            placeholder="Enter number or range"
            data-testid="input-monthly-patients"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function CollaborationStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();
  const [collaborationTypes, setCollaborationTypes] = useState<string[]>(data.collaborationTypes || []);

  const collaborationOptions = [
    { id: "referrals", label: "Patient referrals" },
    { id: "telehealth", label: "Telehealth collaboration" },
    { id: "research", label: "Research/data sharing" },
    { id: "outreach", label: "Community outreach" },
    { id: "training", label: "Training/capacity building" },
  ];

  const handleCollaborationChange = (typeId: string, checked: boolean) => {
    let newTypes = [...collaborationTypes];
    if (checked) {
      newTypes.push(typeId);
    } else {
      newTypes = newTypes.filter(t => t !== typeId);
    }
    setCollaborationTypes(newTypes);
    onDataChange({ collaborationTypes: newTypes });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Handshake className="w-5 h-5 mr-2 text-secondary" />
          {t("collaborationResearch")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>19. Current Digital Health Platforms</Label>
          <Select 
            value={data.hasDigitalPlatforms?.toString() || ""} 
            onValueChange={(value) => onDataChange({ hasDigitalPlatforms: value === "true" })}
          >
            <SelectTrigger data-testid="select-digital-platforms">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">{t("yes")}</SelectItem>
              <SelectItem value="false">{t("no")}</SelectItem>
            </SelectContent>
          </Select>
          <Input
            className="mt-2"
            placeholder="If yes, which platforms?"
            value={data.digitalPlatforms || ""}
            onChange={(e) => onDataChange({ digitalPlatforms: e.target.value })}
            data-testid="input-digital-platforms"
          />
        </div>

        <div>
          <Label>21. {t("partnershipInterest")} *</Label>
          <Select 
            value={data.partnershipInterest || ""} 
            onValueChange={(value) => onDataChange({ partnershipInterest: value as "yes" | "no" | "maybe" })}
          >
            <SelectTrigger data-testid="select-partnership-interest">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">{t("yes")}</SelectItem>
              <SelectItem value="no">{t("no")}</SelectItem>
              <SelectItem value="maybe">{t("maybe")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium mb-3 block">22. Collaboration Types of Interest (if yes/maybe)</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {collaborationOptions.map((type) => (
              <div key={type.id} className="flex items-center space-x-2">
                <Checkbox
                  id={type.id}
                  checked={collaborationTypes.includes(type.id)}
                  onCheckedChange={(checked) => handleCollaborationChange(type.id, checked as boolean)}
                  data-testid={`checkbox-collaboration-${type.id}`}
                />
                <Label htmlFor={type.id} className="text-sm cursor-pointer">
                  {type.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>23. Research Participation</Label>
          <Select 
            value={data.researchParticipation?.toString() || ""} 
            onValueChange={(value) => onDataChange({ researchParticipation: value === "true" })}
          >
            <SelectTrigger data-testid="select-research-participation">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">{t("yes")}</SelectItem>
              <SelectItem value="false">{t("no")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="currentChallenges">24. Current Challenges in Women's Health Services</Label>
          <Textarea
            id="currentChallenges"
            value={data.currentChallenges || ""}
            onChange={(e) => onDataChange({ currentChallenges: e.target.value })}
            placeholder="Describe main challenges you face..."
            rows={4}
            data-testid="textarea-current-challenges"
          />
        </div>

        <div>
          <Label htmlFor="additionalComments">25. Additional Comments & Suggestions</Label>
          <Textarea
            id="additionalComments"
            value={data.additionalComments || ""}
            onChange={(e) => onDataChange({ additionalComments: e.target.value })}
            placeholder="Any additional feedback or concerns..."
            rows={4}
            data-testid="textarea-additional-comments"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function SignatureStep({ data, onDataChange }: { data: FormData, onDataChange: (data: Partial<FormData>) => void }) {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileSignature className="w-5 h-5 mr-2 text-secondary" />
          {t("signatureAgreement")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div>
          <Label htmlFor="authorizedSignature">26. Authorized Representative Signature</Label>
          <p className="text-sm text-muted-foreground mb-3">
            If you agreed to collaborate, please provide your name as authorization
          </p>
          <Input
            id="authorizedSignature"
            value={data.authorizedSignature || ""}
            onChange={(e) => onDataChange({ authorizedSignature: e.target.value })}
            placeholder="Type full name or signature"
            data-testid="input-authorized-signature"
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function FacilityForm() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Update queue count
    const updateQueueCount = async () => {
      const count = await offlineStorage.getQueueCount();
      setQueueCount(count);
    };
    
    updateQueueCount();
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const steps = [
    { id: "student", title: "studentInfo", component: StudentIdentificationStep },
    { id: "consent", title: "Introduction & Consent", component: ConsentStep },
    { id: "facility", title: "facilityInfo", component: FacilityInformationStep },
    { id: "contact", title: "contactDetails", component: ContactDetailsStep },
    { id: "services", title: "servicesCapabilities", component: ServicesStep },
    { id: "collaboration", title: "collaborationResearch", component: CollaborationStep },
    { id: "signature", title: "signatureAgreement", component: SignatureStep },
  ];

  const generatePDF = (data: FormData) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(16);
    doc.text("MamaCare Haven - Facility Record", 14, 20);
    
    // Content
    doc.setFontSize(11);
    let yPosition = 35;
    const lineHeight = 7;
    
    const addText = (label: string, value: string) => {
      doc.text(`${label}: ${value || 'N/A'}`, 14, yPosition);
      yPosition += lineHeight;
    };
    
    addText("Student", data.studentName);
    addText("Student ID", data.studentId || '');
    addText("Facility", data.facilityName);
    addText("Type", data.facilityType);
    addText("Address", data.facilityAddress);
    addText("Contact", `${data.contactName} (${data.contactRole || 'N/A'})`);
    addText("Phone", data.contactPhone);
    addText("Email", data.contactEmail || '');
    addText("Services", data.services?.join(', ') || '');
    addText("Monthly Patients", data.monthlyPatients?.toString() || '');
    addText("Partnership Interest", data.partnershipInterest || '');
    addText("Collaboration Types", data.collaborationTypes?.join(', ') || '');
    addText("Challenges", data.currentChallenges || '');
    addText("Signature", data.authorizedSignature || '');
    addText("Submitted", new Date().toLocaleString());
    
    doc.save(`mamacare-${data.facilityName?.replace(/\s+/g, '_') || 'facility'}-${Date.now()}.pdf`);
  };

  const handleSubmit = async (data: FormData) => {
    try {
      const submissionData = {
        ...data,
        user_id: user?.id,
        device_meta: {
          userAgent: navigator.userAgent,
          timestamp: Date.now(),
          offline: !isOnline
        }
      };

      if (isOnline) {
        // Submit directly
        const response = await fetch('/api/submissions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submissionData),
        });

        if (!response.ok) {
          throw new Error('Submission failed');
        }

        const result = await response.json();
        
        toast({
          title: "Success",
          description: "Submission saved successfully!",
        });

        // Generate PDF
        generatePDF(data);
        
        // Generate shareable link
        const shareLink = `${window.location.origin}/share/${result.id}`;
        navigator.clipboard.writeText(shareLink);
        
        toast({
          title: "Link Copied",
          description: "Shareable link copied to clipboard!",
        });
        
      } else {
        // Store offline
        await offlineStorage.storeSubmission(submissionData);
        setQueueCount(await offlineStorage.getQueueCount());
        
        toast({
          title: "Saved Offline",
          description: "Submission will sync when connection is restored.",
        });
        
        // Generate PDF for offline copy
        generatePDF(data);
      }
      
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Error",
        description: "Failed to submit form. Please try again.",
        variant: "destructive",
      });
    }
  };

  const syncQueue = async () => {
    if (!isOnline) {
      toast({
        title: "No Connection",
        description: "Cannot sync while offline.",
        variant: "destructive",
      });
      return;
    }

    try {
      const unsynced = await offlineStorage.getUnsynced();
      
      for (const item of unsynced) {
        const response = await fetch('/api/submissions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(item.data),
        });

        if (response.ok) {
          await offlineStorage.markAsSynced(item.id);
        }
      }
      
      await offlineStorage.clearSynced();
      setQueueCount(await offlineStorage.getQueueCount());
      
      toast({
        title: "Sync Complete",
        description: "All offline submissions have been synced.",
      });
      
    } catch (error) {
      console.error("Sync error:", error);
      toast({
        title: "Sync Failed",
        description: "Some submissions could not be synced.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Heart className="text-secondary text-xl" />
                <h1 className="text-lg font-semibold text-foreground">MamaCare Haven</h1>
              </div>
              <span className="text-sm text-muted-foreground hidden sm:block">Field Collector</span>
            </div>

            <div className="flex items-center space-x-4">
              {/* Network Status */}
              <div className={`status-indicator ${isOnline ? 'status-online' : 'status-offline'}`}>
                {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>{isOnline ? t("online") : t("offline")}</span>
              </div>

              {/* Sync Button */}
              {queueCount > 0 && (
                <Button
                  size="sm"
                  onClick={syncQueue}
                  disabled={!isOnline}
                  data-testid="button-sync-queue"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {t("sync")} ({queueCount})
                </Button>
              )}

              {/* User Info */}
              {user && (
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <MultiStepForm
          steps={steps}
          onSubmit={handleSubmit}
        />
      </main>
    </div>
  );
}
