import { useState, useEffect } from "react";
import { CalendarIcon, Upload } from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Calendar } from "./ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";

export default function EditCandidateModal({ candidate, isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: "",
    party: "",
    position: "",
    age: "",
    experience: "",
    status: "",
    email: "",
    phone: "",
    address: "",
    biography: "",
    education: "",
    achievements: "",
    platform: "",
    campaignGoals: "",
    website: "",
    twitter: "",
    facebook: "",
  });

  const [registrationDate, setRegistrationDate] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Populate form when candidate changes
  useEffect(() => {
    if (candidate) {
      setFormData({
        name: candidate.name,
        party: candidate.party,
        position: candidate.position,
        age: candidate.age.toString(),
        experience: candidate.experience,
        status: candidate.status,
        email: `${candidate.name
          .toLowerCase()
          .replace(/\s+/g, ".")}@campaign.com`,
        phone: `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${
          Math.floor(Math.random() * 9000) + 1000
        }`,
        address: `${
          Math.floor(Math.random() * 9999) + 1
        } Main St, City, ST 12345`,
        biography: `${candidate.name} is a dedicated public servant with ${candidate.experience} of experience in politics and community service.`,
        education:
          "Bachelor of Arts in Political Science - State University\nMaster of Public Administration - National University",
        achievements:
          "Led successful campaign for education funding increase\nAuthored landmark environmental protection legislation\nEstablished community outreach programs",
        platform:
          "Strengthen public education and increase teacher pay\nExpand access to affordable healthcare\nPromote sustainable economic development",
        campaignGoals:
          "Increase voter turnout by 25%\nRaise $500,000 for campaign activities\nHost 50 community town halls",
        website: `https://${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}.com`,
        twitter: `https://twitter.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
        facebook: `https://facebook.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
      });
      setRegistrationDate(
        candidate.registrationDate
          ? new Date(candidate.registrationDate).toISOString().split("T")[0]
          : ""
      );
      setAvatarPreview(candidate.avatar);
    }
  }, [candidate]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!candidate) return;

    setIsLoading(true);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const updatedCandidate = {
      ...candidate,
      name: formData.name,
      party: formData.party,
      position: formData.position,
      age: Number.parseInt(formData.age),
      experience: formData.experience,
      status: formData.status,
      registrationDate: registrationDate
        ? new Date(registrationDate)
        : candidate.registrationDate,
      avatar: avatarPreview,
    };

    onSave?.(updatedCandidate);
    setIsLoading(false);
    onClose();
  };

  const resetForm = () => {
    if (candidate) {
      setFormData({
        name: candidate.name,
        party: candidate.party,
        position: candidate.position,
        age: candidate.age.toString(),
        experience: candidate.experience,
        status: candidate.status,
        email: `${candidate.name
          .toLowerCase()
          .replace(/\s+/g, ".")}@campaign.com`,
        phone: `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${
          Math.floor(Math.random() * 9000) + 1000
        }`,
        address: `${
          Math.floor(Math.random() * 9999) + 1
        } Main St, City, ST 12345`,
        biography: `${candidate.name} is a dedicated public servant with ${candidate.experience} of experience in politics and community service.`,
        education:
          "Bachelor of Arts in Political Science - State University\nMaster of Public Administration - National University",
        achievements:
          "Led successful campaign for education funding increase\nAuthored landmark environmental protection legislation\nEstablished community outreach programs",
        platform:
          "Strengthen public education and increase teacher pay\nExpand access to affordable healthcare\nPromote sustainable economic development",
        campaignGoals:
          "Increase voter turnout by 25%\nRaise $500,000 for campaign activities\nHost 50 community town halls",
        website: `https://${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}.com`,
        twitter: `https://twitter.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
        facebook: `https://facebook.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
      });
      setRegistrationDate(
        candidate.registrationDate
          ? new Date(candidate.registrationDate).toISOString().split("T")[0]
          : ""
      );
      setAvatarPreview(candidate.avatar);
    }
  };

  if (!candidate || !isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold">
            Edit Candidate
          </DialogTitle>
          <p className="text-muted-foreground">
            Update the candidate information below.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
              <CardDescription>
                Essential candidate details and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Avatar Upload */}
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center space-y-2">
                  <Avatar className="h-24 w-24">
                    <AvatarImage
                      src={avatarPreview || "/placeholder.svg"}
                      alt="Candidate avatar"
                    />
                    <AvatarFallback className="text-lg">
                      {formData.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase() || "CN"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-center">
                    <Label htmlFor="avatar-upload" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" asChild>
                        <span>
                          <Upload className="mr-2 h-4 w-4" />
                          Change Photo
                        </span>
                      </Button>
                    </Label>
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      JPG, PNG up to 5MB
                    </p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="Enter candidate's full name"
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Enter age"
                      value={formData.age}
                      onChange={(e) => handleInputChange("age", e.target.value)}
                      required
                      min="18"
                      max="100"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="party">Political Party *</Label>
                    <Select
                      value={formData.party}
                      onValueChange={(value) =>
                        handleInputChange("party", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select political party" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Democratic Party">
                          Democratic Party
                        </SelectItem>
                        <SelectItem value="Republican Party">
                          Republican Party
                        </SelectItem>
                        <SelectItem value="Independent">Independent</SelectItem>
                        <SelectItem value="Green Party">Green Party</SelectItem>
                        <SelectItem value="Libertarian Party">
                          Libertarian Party
                        </SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position">Running for Position *</Label>
                    <Select
                      value={formData.position}
                      onValueChange={(value) =>
                        handleInputChange("position", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="President">President</SelectItem>
                        <SelectItem value="Governor">Governor</SelectItem>
                        <SelectItem value="Senator">Senator</SelectItem>
                        <SelectItem value="Mayor">Mayor</SelectItem>
                        <SelectItem value="City Council">
                          City Council
                        </SelectItem>
                        <SelectItem value="County Commissioner">
                          County Commissioner
                        </SelectItem>
                        <SelectItem value="School Board">
                          School Board
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="experience">Political Experience</Label>
                  <Input
                    id="experience"
                    placeholder="e.g., 8 years, 12 years"
                    value={formData.experience}
                    onChange={(e) =>
                      handleInputChange("experience", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      handleInputChange("status", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Registration Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {registrationDate ? (
                          format(registrationDate, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={registrationDate}
                        onSelect={setRegistrationDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
              <CardDescription>How to reach the candidate</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="candidate@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Street address, City, State, ZIP"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Biography & Background Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Biography & Background</CardTitle>
              <CardDescription>
                Candidate's background and qualifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="biography">Biography</Label>
                <Textarea
                  id="biography"
                  placeholder="Write a brief biography of the candidate..."
                  value={formData.biography}
                  onChange={(e) =>
                    handleInputChange("biography", e.target.value)
                  }
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">Education</Label>
                <Textarea
                  id="education"
                  placeholder="List educational background (one per line)..."
                  value={formData.education}
                  onChange={(e) =>
                    handleInputChange("education", e.target.value)
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="achievements">Key Achievements</Label>
                <Textarea
                  id="achievements"
                  placeholder="List key achievements and accomplishments (one per line)..."
                  value={formData.achievements}
                  onChange={(e) =>
                    handleInputChange("achievements", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Campaign Information Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Campaign Information</CardTitle>
              <CardDescription>Platform and campaign details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="platform">Campaign Platform</Label>
                <Textarea
                  id="platform"
                  placeholder="List key policy positions and priorities (one per line)..."
                  value={formData.platform}
                  onChange={(e) =>
                    handleInputChange("platform", e.target.value)
                  }
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaignGoals">Campaign Goals</Label>
                <Textarea
                  id="campaignGoals"
                  placeholder="List primary campaign objectives (one per line)..."
                  value={formData.campaignGoals}
                  onChange={(e) =>
                    handleInputChange("campaignGoals", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Media & Online Presence Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Social Media & Online Presence
              </CardTitle>
              <CardDescription>
                Candidate's online presence and social media accounts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://candidate.com"
                    value={formData.website}
                    onChange={(e) =>
                      handleInputChange("website", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitter">Twitter</Label>
                  <Input
                    id="twitter"
                    type="url"
                    placeholder="https://twitter.com/candidate"
                    value={formData.twitter}
                    onChange={(e) =>
                      handleInputChange("twitter", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input
                    id="facebook"
                    type="url"
                    placeholder="https://facebook.com/candidate"
                    value={formData.facebook}
                    onChange={(e) =>
                      handleInputChange("facebook", e.target.value)
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Preview */}
          {formData.name && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preview</CardTitle>
                <CardDescription>
                  How this candidate will appear in the system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <Avatar className="h-12 w-12">
                    <AvatarImage
                      src={avatarPreview || "/placeholder.svg"}
                      alt={formData.name}
                    />
                    <AvatarFallback>
                      {formData.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{formData.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {formData.position && `Running for ${formData.position}`}
                      {formData.position && formData.party && " • "}
                      {formData.party}
                    </p>
                    <div className="flex gap-2 mt-2">
                      {formData.party && (
                        <Badge variant="outline" className="text-xs">
                          {formData.party}
                        </Badge>
                      )}
                      <Badge
                        variant="default"
                        className={`text-xs ${
                          formData.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {formData.status}
                      </Badge>
                    </div>
                  </div>
                  {formData.age && (
                    <div className="text-right">
                      <p className="text-sm font-medium">Age {formData.age}</p>
                      {formData.experience && (
                        <p className="text-xs text-muted-foreground">
                          {formData.experience} experience
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={isLoading}
            >
              Reset Changes
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
