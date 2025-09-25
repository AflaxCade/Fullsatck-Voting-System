import { useState, useEffect } from "react";
import {
  User, Mail, Phone, MapPin, Calendar, Edit, Camera, Shield, Activity,
  Award, Vote, Clock, ArrowLeft, Eye, EyeOff, CheckCircle, XCircle
} from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import useApi from "../hooks/useApi";
import { getValidAccessToken } from "../utils/tokenHelper";
import axios from "axios";
import useMeta from "../hooks/useMeta";


export default function Profile() {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const { fetchUserProfile, fetchVotes } = useApi();
  const [profile, setProfile] = useState({});
  const [votes, setVotes] = useState([]);

  useMeta({
    title: "VoteApp | Profile",
    description: "View and edit your profile information.",
  });

  const handleInputChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const tokens = await getValidAccessToken();
      if (!tokens?.access) return;

      const formData = new FormData();
      const fields = ["first_name", "last_name", "username", "phone", "email", "address"];
      fields.forEach((field) => formData.append(field, profile[field] || ""));
      if (avatarFile) formData.append("profile_picture", avatarFile);

      const response = await axios.patch(`${apiUrl}/api/profiles/me/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `JWT ${tokens.access}`,
        },
      });

      setProfile(response.data);
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.detail ||
          Object.values(error.response?.data)?.[0]?.[0] ||
          "An error occurred"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset any changes if needed
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordStrength.score < 3) {
      toast.error("Password is too weak. Please choose a stronger password.")
      return
    }

    if (!passwordsMatch) {
      toast.error("Passwords do not match. Please make sure both passwords are identical.")
      return
    }
    setIsUpdating(true)
    try {
      const tokens  = await getValidAccessToken();
      if (!tokens?.access) return;

      await axios.post(`${apiUrl}/auth/users/set_password/`, {
        current_password: currentPassword,
        new_password: newPassword,
      }, {
        headers: {
          Authorization: `JWT ${tokens.access}`,
        },
      })
      toast.success("Password changed successfully!")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      console.error("Error changing password:", error)
      toast.error(typeof error.response?.data === "string"
        ? error.response.data
        : error.response?.data?.detail ||
        Object.values(error.response?.data)?.[0]?.[0] ||
        "An error occurred")
    } finally {
      setIsUpdating(false)
    }
  }

  const getPasswordStrength = (password) => {
    let score = 0
    const feedback = []

    if (password.length >= 8) {
      score += 1
    } else {
      feedback.push("At least 8 characters")
    }

    if (/[a-z]/.test(password)) {
      score += 1
    } else {
      feedback.push("One lowercase letter")
    }

    if (/[A-Z]/.test(password)) {
      score += 1
    } else {
      feedback.push("One uppercase letter")
    }

    if (/\d/.test(password)) {
      score += 1
    } else {
      feedback.push("One number")
    }

    if (/[^a-zA-Z0-9]/.test(password)) {
      score += 1
    } else {
      feedback.push("One special character")
    }

    let color = "bg-red-500"
    if (score >= 4) color = "bg-green-500"
    else if (score >= 3) color = "bg-yellow-500"
    else if (score >= 2) color = "bg-orange-500"

    return { score, feedback, color }
  }

  const passwordStrength = getPasswordStrength(newPassword)
  const passwordsMatch = newPassword === confirmPassword && confirmPassword !== ""

  const getElectionTypeColor = (type) => {
    switch (type) {
      case "Presidential":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "Vice Presidential":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "Secretary":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  // Statistics
  const stats = [
    { label: "Elections Managed", value: 24, icon: Award },
    { label: "Candidates Processed", value: 156, icon: User },
    { label: "Reports Generated", value: 89, icon: Activity },
    { label: "System Uptime", value: "99.9%", icon: Shield },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [userProfile, userVotes] = await Promise.all([fetchUserProfile(), fetchVotes()]);
        setProfile(userProfile);
        setVotes(userVotes.results);
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <AppHeader showSidebarTrigger={false} />
        <main className="flex-1 container mx-auto max-w-7xl px-4 py-6">
          {/* Header skeleton */}
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-9 w-32 mb-2" />
              <Skeleton className="h-5 w-80" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3 mt-6">
            {/* Profile Overview Skeleton */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="text-center">
                  <div className="flex flex-col items-center space-y-4">
                    <Skeleton className="h-24 w-24 rounded-full" />
                    <div className="text-center space-y-2">
                      <Skeleton className="h-8 w-40 mx-auto" />
                      <Skeleton className="h-5 w-32 mx-auto" />
                      <Skeleton className="h-6 w-24 mx-auto rounded-full" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-4 flex-1" />
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <div className="flex flex-wrap gap-1">
                      {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-5 w-16 rounded-full" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats Skeleton */}
              <Card className="mt-6">
                <CardHeader>
                  <Skeleton className="h-6 w-24" />
                </CardHeader>
                <CardContent className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                      <Skeleton className="h-4 w-12" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Main Content Skeleton */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                {/* Tabs skeleton */}
                <div className="grid w-full grid-cols-4 gap-2">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-10 rounded-md" />
                  ))}
                </div>

                {/* Content skeleton */}
                <Card>
                  <CardHeader>
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-80" />
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-10 w-full" />
                    </div>

                    <div className="space-y-2">
                      <Skeleton className="h-4 w-8" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader showSidebarTrigger={false} />
      <main className="flex-1 container mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
            <p className="text-muted-foreground">
              Manage your personal information and account settings.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
            {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProfile} disabled={isSaving}>
                  {isSaving ? (
                    <span>
                      <svg className="animate-spin h-5 w-5 mr-2 inline-block text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                      </svg>
                      Saving Changes...
                    </span>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 mt-6">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage
                        src={avatarPreview || profile.profile_picture}
                        alt="Profile"
                      />
                      <AvatarFallback className="text-2xl">
                        {profile.first_name[0] || ""}
                        {profile.last_name[0] || ""}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <div className="absolute -bottom-2 -right-2">
                        <Label
                          htmlFor="avatar-upload"
                          className="cursor-pointer"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                            <Camera className="h-4 w-4" />
                          </div>
                        </Label>
                        <Input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarUpload}
                        />
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <h2 className="text-2xl font-bold">
                      {profile.first_name} {profile.last_name}
                    </h2>
                    <p className="text-muted-foreground">
                      Username:- {profile.username}
                    </p>
                    <Badge variant="secondary" className="mt-2">
                      {profile.role}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{profile.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{profile.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Joined {format(profile.date_joined, "MMMM yyyy")}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Permissions</h4>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-xs">
                      {profile.role === "admin"
                        ? "Full Access and User Management"
                        : profile.role === "voter"
                          ? "View Election, Results and Vote"
                          : profile.role}

                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <stat.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{stat.label}</span>
                    </div>
                    <span className="font-medium">{stat.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="personal" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                <TabsTrigger value="votes">My Votes</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
              </TabsList>

              {/* Personal Information */}
              <TabsContent value="personal" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Update your personal details and contact information.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={profile.first_name}
                          onChange={(e) =>
                            handleInputChange("first_name", e.target.value)
                          }
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={profile.last_name}
                          onChange={(e) =>
                            handleInputChange("last_name", e.target.value)
                          }
                          disabled={!isEditing}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={profile.username}
                          onChange={(e) =>
                            handleInputChange("username", e.target.value)
                          }
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={profile.phone}
                          onChange={(e) =>
                            handleInputChange("phone", e.target.value)
                          }
                          disabled={!isEditing}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={profile.address}
                        onChange={(e) =>
                          handleInputChange("address", e.target.value)
                        }
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value="Experienced administrator with over 10 years in election management and democratic processes. Passionate about ensuring fair and transparent voting systems."
                        onChange={(e) =>
                          handleInputChange("bio", e.target.value)
                        }
                        disabled={!isEditing}
                        rows={4}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* My Votes Tab */}
              <TabsContent value="votes" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Vote className="h-5 w-5" />
                      My Voting History
                    </CardTitle>
                    <CardDescription>
                      View all elections you have participated in and your
                      voting choices.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {votes.length > 0 && profile.role === "voter" ? (
                      <div className="space-y-4">
                        {votes.map((vote) => (
                          <Card
                            key={vote.id}
                            className="border-l-4 border-l-primary"
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="space-y-2 flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-lg">
                                      {vote.election.election_type}
                                    </h4>
                                    <Badge
                                      variant="outline"
                                      className={getElectionTypeColor(
                                        vote.election.election_type
                                      )}
                                    >
                                      {vote.election.election_type}
                                    </Badge>
                                  </div>

                                  <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">
                                      Voted for:
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <p className="font-medium">
                                        {vote.candidate.name}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <Calendar className="h-4 w-4" />
                                      <span>
                                        {format(vote.timestamp, "MMM dd, yyyy")}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-4 w-4" />
                                      <span>
                                        {format(vote.timestamp, "h:mm a")}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                    <CheckCircle className="mr-1 h-3 w-3" />
                                    Verified
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}

                        {/* Voting Summary */}
                        <Card className="bg-muted/50 dark:bg-muted/20">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">
                                  Voting Summary
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  You have participated in {votes.length}{" "}
                                  election
                                  {votes.length !== 1 ? "s" : ""}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-primary">
                                  {votes.length}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Total Votes
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Vote className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                          No Votes Cast Yet
                        </h3>
                        <p className="text-muted-foreground mb-4">
                          You haven't participated in any elections yet. When
                          you cast your first vote, it will appear here along
                          with your voting history.
                        </p>
                        <div className="bg-muted/50 dark:bg-muted/20 rounded-lg p-4 max-w-md mx-auto">
                          <p className="text-sm text-muted-foreground">
                            <strong>Note:</strong> Your voting history is
                            private and secure. Only you can view your voting
                            choices, and this information is encrypted and
                            protected.
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Security Settings
                    </CardTitle>
                    <CardDescription>Manage your account security and authentication preferences.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Last Login</Label>
                        <p className="text-sm text-muted-foreground">
                          {format(
                            "2024-01-15T10:35:00",
                            "MMM dd, yyyy 'at' h:mm a"
                          )}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Account Status</Label>
                        <Badge
                          variant="default"
                          className="bg-green-100 text-green-800"
                        >
                          Active & Secure
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Change Password */}
                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Update your account password for better security.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showCurrentPassword ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          >
                            {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showNewPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                          >
                            {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>

                        {newPassword && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">Password strength</span>
                              <span
                                className={`font-medium ${passwordStrength.score >= 4
                                  ? "text-green-600"
                                  : passwordStrength.score >= 3
                                    ? "text-yellow-600"
                                    : passwordStrength.score >= 2
                                      ? "text-orange-600"
                                      : "text-red-600"
                                  }`}
                              >
                                {passwordStrength.score >= 4
                                  ? "Strong"
                                  : passwordStrength.score >= 3
                                    ? "Good"
                                    : passwordStrength.score >= 2
                                      ? "Fair"
                                      : "Weak"}
                              </span>
                            </div>
                            <Progress value={(passwordStrength.score / 5) * 100} className="h-2" />
                            {passwordStrength.feedback.length > 0 && (
                              <div className="text-xs text-muted-foreground">
                                <p>Password must contain:</p>
                                <ul className="list-disc list-inside space-y-1 mt-1">
                                  {passwordStrength.feedback.map((item, index) => (
                                    <li key={index}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>

                        {confirmPassword && (
                          <div className={`flex items-center text-xs ${passwordsMatch ? "text-green-600" : "text-red-600"}`}>
                            {passwordsMatch ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                            {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                          </div>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isUpdating || !passwordsMatch || passwordStrength.score < 3 || !currentPassword}
                      >
                        {isUpdating ? (
                          <span>
                            <svg className="animate-spin h-5 w-5 mr-2 inline-block text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                            </svg>
                            Changing Password...
                          </span>
                        ) : (
                          'Change Password'
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}
