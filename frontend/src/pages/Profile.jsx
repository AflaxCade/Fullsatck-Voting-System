import React from "react"

import { useState } from "react"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Camera,
  Shield,
  Activity,
  Award,
  Vote,
  CheckCircle,
  Clock,
} from "lucide-react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import DashboardLayout from "@/components/DashboardLayout"
import { toast } from "sonner"

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState("/placeholder.svg?height=120&width=120")

  // Profile data
  const [profile, setProfile] = useState({
    firstName: "John",
    lastName: "Anderson",
    email: "john.anderson@voteapp.com",
    phone: "+1 (555) 123-4567",
    address: "123 Main St, City, State 12345",
    bio: "Experienced administrator with over 10 years in election management and democratic processes. Passionate about ensuring fair and transparent voting systems.",
    jobTitle: "Senior Election Administrator",
    department: "Election Management",
    joinDate: new Date("2020-03-15"),
    lastLogin: new Date("2024-01-15T10:30:00"),
    role: "Super Admin",
    permissions: ["Full Access", "User Management", "System Configuration", "Data Export"],
  })

  // User's voting history
  const userVotes = [
    {
      id: 1,
      electionTitle: "2024 Presidential Election",
      candidateName: "Sarah Johnson",
      candidateParty: "Democratic Party",
      voteDate: new Date("2024-01-10T14:30:00"),
      status: "Verified",
      electionType: "Presidential",
    },
    {
      id: 2,
      electionTitle: "2023 City Council Election",
      candidateName: "Michael Chen",
      candidateParty: "Independent",
      voteDate: new Date("2023-11-15T10:45:00"),
      status: "Verified",
      electionType: "Local",
    },
    {
      id: 3,
      electionTitle: "2023 School Board Election",
      candidateName: "Emily Rodriguez",
      candidateParty: "Non-partisan",
      voteDate: new Date("2023-09-20T16:20:00"),
      status: "Verified",
      electionType: "Educational",
    },
  ]

  const handleInputChange = (field, value ) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsLoading(false)
    setIsEditing(false)
    toast.success("Profile updated successfully!")
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    // Reset any changes if needed
  }

  const getPartyColor = (party) => {
    switch (party) {
      case "Democratic Party":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "Republican Party":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "Independent":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      case "Green Party":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "Non-partisan":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  const getElectionTypeColor = (type) => {
    switch (type) {
      case "Presidential":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300"
      case "Local":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "Educational":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  // Activity data
  const recentActivity = [
    { action: "Updated candidate information", timestamp: new Date("2024-01-15T14:30:00"), type: "edit" },
    { action: "Exported election results", timestamp: new Date("2024-01-15T11:15:00"), type: "export" },
    { action: "Added new election", timestamp: new Date("2024-01-14T16:45:00"), type: "create" },
    { action: "Modified user permissions", timestamp: new Date("2024-01-14T09:20:00"), type: "admin" },
    { action: "Generated system report", timestamp: new Date("2024-01-13T13:10:00"), type: "report" },
  ]

  // Statistics
  const stats = [
    { label: "Elections Managed", value: 24, icon: Award },
    { label: "Candidates Processed", value: 156, icon: User },
    { label: "Reports Generated", value: 89, icon: Activity },
    { label: "System Uptime", value: "99.9%", icon: Shield },
  ]

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
          <p className="text-muted-foreground">Manage your personal information and account settings.</p>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={handleCancelEdit}>
                Cancel
              </Button>
              <Button onClick={handleSaveProfile} disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Changes"}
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={avatarPreview || "/placeholder.svg"} alt="Profile" />
                    <AvatarFallback className="text-2xl">
                      {profile.firstName[0]}
                      {profile.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <div className="absolute -bottom-2 -right-2">
                      <Label htmlFor="avatar-upload" className="cursor-pointer">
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
                    {profile.firstName} {profile.lastName}
                  </h2>
                  <p className="text-muted-foreground">{profile.jobTitle}</p>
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
                  <span className="text-sm">Joined {format(profile.joinDate, "MMMM yyyy")}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Permissions</h4>
                <div className="flex flex-wrap gap-1">
                  {profile.permissions.map((permission) => (
                    <Badge key={permission} variant="outline" className="text-xs">
                      {permission}
                    </Badge>
                  ))}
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
                <div key={stat.label} className="flex items-center justify-between">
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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="personal">Personal Info</TabsTrigger>
              <TabsTrigger value="votes">My Votes</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            {/* Personal Information */}
            <TabsContent value="personal" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your personal details and contact information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profile.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profile.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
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
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={profile.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="jobTitle">Job Title</Label>
                      <Input
                        id="jobTitle"
                        value={profile.jobTitle}
                        onChange={(e) => handleInputChange("jobTitle", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={profile.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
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
                    View all elections you have participated in and your voting choices.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {userVotes.length > 0 ? (
                    <div className="space-y-4">
                      {userVotes.map((vote) => (
                        <Card key={vote.id} className="border-l-4 border-l-primary">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-semibold text-lg">{vote.electionTitle}</h4>
                                  <Badge variant="outline" className={getElectionTypeColor(vote.electionType)}>
                                    {vote.electionType}
                                  </Badge>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-sm text-muted-foreground">Voted for:</p>
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium">{vote.candidateName}</p>
                                    <Badge variant="outline" className={getPartyColor(vote.candidateParty)}>
                                      {vote.candidateParty}
                                    </Badge>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    <span>{format(vote.voteDate, "MMM dd, yyyy")}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{format(vote.voteDate, "h:mm a")}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                  <CheckCircle className="mr-1 h-3 w-3" />
                                  {vote.status}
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
                              <h4 className="font-semibold">Voting Summary</h4>
                              <p className="text-sm text-muted-foreground">
                                You have participated in {userVotes.length} election{userVotes.length !== 1 ? "s" : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary">{userVotes.length}</p>
                              <p className="text-xs text-muted-foreground">Total Votes</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Vote className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Votes Cast Yet</h3>
                      <p className="text-muted-foreground mb-4">
                        You haven't participated in any elections yet. When you cast your first vote, it will appear
                        here along with your voting history.
                      </p>
                      <div className="bg-muted/50 dark:bg-muted/20 rounded-lg p-4 max-w-md mx-auto">
                        <p className="text-sm text-muted-foreground">
                          <strong>Note:</strong> Your voting history is private and secure. Only you can view your
                          voting choices, and this information is encrypted and protected.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Your recent actions and system interactions.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 rounded-lg border">
                        <div
                          className={`h-2 w-2 rounded-full ${
                            activity.type === "edit"
                              ? "bg-blue-500"
                              : activity.type === "export"
                                ? "bg-green-500"
                                : activity.type === "create"
                                  ? "bg-purple-500"
                                  : activity.type === "admin"
                                    ? "bg-orange-500"
                                    : "bg-gray-500"
                          }`}
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.action}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(activity.timestamp, "MMM dd, yyyy 'at' h:mm a")}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {activity.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Your activity and performance over time.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Tasks Completed This Month</span>
                      <span className="font-medium">23/30</span>
                    </div>
                    <Progress value={77} className="h-2" />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>System Efficiency</span>
                      <span className="font-medium">94%</span>
                    </div>
                    <Progress value={94} className="h-2" />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>User Satisfaction</span>
                      <span className="font-medium">4.8/5.0</span>
                    </div>
                    <Progress value={96} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Information</CardTitle>
                  <CardDescription>Monitor your account security and access history.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Last Login</Label>
                      <p className="text-sm text-muted-foreground">
                        {format(profile.lastLogin, "MMM dd, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label>Account Status</Label>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        Active & Secure
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium">Security Features</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Two-Factor Authentication</p>
                          <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Enabled
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Password Strength</p>
                          <p className="text-xs text-muted-foreground">Last changed 30 days ago</p>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Strong
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Login Notifications</p>
                          <p className="text-xs text-muted-foreground">Get notified of new logins</p>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Active
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium">Recent Login History</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span>Chrome on Windows</span>
                        <span className="text-muted-foreground">2 hours ago</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Safari on iPhone</span>
                        <span className="text-muted-foreground">1 day ago</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Firefox on macOS</span>
                        <span className="text-muted-foreground">3 days ago</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  )
}
