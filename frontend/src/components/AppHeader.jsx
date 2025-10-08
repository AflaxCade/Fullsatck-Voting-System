import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { Bell, Moon, Search, Sun } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { SafeSidebarTrigger as SidebarTrigger } from './SafeSidebarTrigger';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useTheme } from './ThemeProvider';
import { Link } from 'react-router';
import { Skeleton } from './ui/skeleton';

function AppHeader({
  searchPlaceholder = 'Search...',
  searchValue = '',
  onSearchChange,
  showSidebarTrigger = true,
}) {
  const { theme, setTheme } = useTheme();
  const { logoutUser, userProfile } = useContext(AuthContext);

  const imgurl = userProfile?.profile_picture ? `${userProfile.profile_picture}` : '';

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4 min-w-0">
      {showSidebarTrigger && <SidebarTrigger className="-ml-1 flex-shrink-0" />}

      <div className="flex flex-1 items-center gap-2 min-w-0">
        <div className="relative flex-1 max-w-md min-w-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={searchPlaceholder}
            className="pl-8 w-full"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-8 w-8"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>

        <Button variant="ghost" size="icon" className="h-8 w-8 hidden sm:flex">
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notifications</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={imgurl} alt="Profile" />
                <AvatarFallback>
                  {userProfile?.first_name?.[0] || ''}
                  {userProfile?.last_name?.[0] || ''}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                {!userProfile ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-medium leading-none">
                      {userProfile.role === "admin" ? "Admin User" : "Voter User"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile.email || "No email provided"}
                    </p>
                  </>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile">Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logoutUser}>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default AppHeader;