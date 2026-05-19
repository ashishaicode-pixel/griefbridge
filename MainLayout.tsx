import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect } from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'My Journal', path: '/journal' },
    { name: 'Memory Space', path: '/memory' },
    { name: 'Reflection', path: '/reflection' },
    { name: 'About', path: '/about' },
  ];

  useEffect(() => {
    const savedSound = localStorage.getItem('ambient_sound_enabled');
    if (savedSound === 'true') {
      setSoundEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (soundEnabled && !audioElement) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3');
      audio.loop = true;
      audio.volume = 0.3;
      audio.play().catch(console.error);
      setAudioElement(audio);
    } else if (!soundEnabled && audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }

    return () => {
      if (audioElement) {
        audioElement.pause();
      }
    };
  }, [soundEnabled]);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    localStorage.setItem('ambient_sound_enabled', String(newState));
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.path}
          to={link.path}
          onClick={() => mobile && setMobileMenuOpen(false)}
          className={`text-sm font-medium transition-colors hover:text-primary ${
            location.pathname === link.path ? 'text-primary' : 'text-foreground'
          }`}
        >
          {link.name}
        </Link>
      ))}
    </>
  );

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold">GriefBridge</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <NavLinks />
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSound}
              className="h-9 w-9"
              title={soundEnabled ? 'Disable ambient sound' : 'Enable ambient sound'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>

            {user ? (
              <Button variant="outline" onClick={handleSignOut} className="hidden md:flex">
                Sign Out
              </Button>
            ) : (
              <Button asChild variant="outline" className="hidden md:flex">
                <Link to="/login">Sign In</Link>
              </Button>
            )}

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <nav className="flex flex-col gap-4 mt-8">
                  <NavLinks mobile />
                  <div className="border-t pt-4 mt-4">
                    {user ? (
                      <Button
                        variant="outline"
                        onClick={() => {
                          handleSignOut();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full"
                      >
                        Sign Out
                      </Button>
                    ) : (
                      <Button asChild variant="outline" className="w-full">
                        <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                          Sign In
                        </Link>
                      </Button>
                    )}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-6 md:py-8">
        <div className="container px-4 md:px-8 text-center text-sm text-muted-foreground">
          <p>© 2026 GriefBridge. A companion for the quiet moments between.</p>
        </div>
      </footer>
    </div>
  );
}
