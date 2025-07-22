import { Eye, Mail, Phone, Calendar, Shield, Clock, Activity } from "lucide-react"
import { format } from "date-fns"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"


export default function UserDetailsModal({ open, onOpenChange, user }) {
  if (!user) return null

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>
      case "Inactive":
        return <Badge variant="secondary">Inactive</Badge>
      case "Suspended":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">Suspended</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case "Super Admin":
        return (
          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Super Admin</Badge>
        )
      case "Admin":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Admin</Badge>
      case "Election Manager":
        return (
          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
            Election Manager
          </Badge>
        )
      case "Moderator":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Moderator</Badge>
        )
      case "Voter":
        return <Badge variant="outline">Voter</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-background text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Eye className="h-5 w-5" />
            User Details
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Complete information about {user.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Profile Header */}
          <Card className="bg-card text-card-foreground border-border">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback className="text-lg bg-primary/10 text-foreground">
                    {user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold text-foreground">{user.name}</h3>
                    {getStatusBadge(user.status)}
                  </div>
                  <div className="flex items-center gap-2">{getRoleBadge(user.role)}</div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      <span className="text-foreground">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      <span className="text-foreground">{user.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account Information */}
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Shield className="h-4 w-4" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">User ID:</span>
                    <span className="text-sm text-muted-foreground">#{user.id.toString().padStart(6, "0")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Status:</span>
                    {getStatusBadge(user.status)}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Role:</span>
                    {getRoleBadge(user.role)}
                  </div>
                </div>
                <Separator className="bg-border" />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium flex items-center gap-1 text-foreground">
                      <Calendar className="h-3 w-3" />
                      Join Date:
                    </span>
                    <span className="text-sm text-muted-foreground">{format(user.joinDate, "MMM dd, yyyy")}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium flex items-center gap-1 text-foreground">
                      <Clock className="h-3 w-3" />
                      Last Login:
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {format(user.lastLogin, "MMM dd, yyyy 'at' h:mm a")}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activity Statistics */}
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Activity className="h-4 w-4" />
                  Activity Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-foreground">Votes Cast:</span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{user.votesCount}</div>
                      <div className="text-xs text-muted-foreground">Total votes</div>
                    </div>
                  </div>
                  {user.electionsManaged > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-foreground">Elections Managed:</span>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                          {user.electionsManaged}
                        </div>
                        <div className="text-xs text-muted-foreground">Total managed</div>
                      </div>
                    </div>
                  )}
                </div>
                <Separator className="bg-border" />
                <div className="space-y-2">
                  <span className="text-sm font-medium text-foreground">Account Age:</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.floor((new Date().getTime() - user.joinDate.getTime()) / (1000 * 60 * 60 * 24))} days
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Permissions */}
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Permissions & Access</CardTitle>
              <CardDescription className="text-muted-foreground">
                Current permissions assigned to this user
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {user.permissions.map((permission, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {permission}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Activity</CardTitle>
              <CardDescription className="text-muted-foreground">Latest actions performed by this user</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-muted-foreground">{format(user.lastLogin, "MMM dd, yyyy 'at' h:mm a")}</span>
                  <span className="text-foreground">Logged in to the system</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-muted-foreground">
                    {format(new Date(user.lastLogin.getTime() - 2 * 60 * 60 * 1000), "MMM dd, yyyy 'at' h:mm a")}
                  </span>
                  <span className="text-foreground">Updated profile information</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-muted-foreground">
                    {format(new Date(user.lastLogin.getTime() - 24 * 60 * 60 * 1000), "MMM dd, yyyy 'at' h:mm a")}
                  </span>
                  <span className="text-foreground">Participated in election voting</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
