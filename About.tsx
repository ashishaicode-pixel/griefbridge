import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink } from 'lucide-react';

export default function About() {
  const resources = [
    {
      name: 'iCall India',
      description: 'Free counseling service',
      phone: '+91 9152987821',
      website: 'https://icallhelpline.org/'
    },
    {
      name: 'Vandrevala Foundation',
      description: '24/7 mental health helpline',
      phone: '1860 2662 345 / 1800 2333 330',
      website: 'https://www.vandrevalafoundation.com/'
    },
    {
      name: 'International Association for Suicide Prevention',
      description: 'Global crisis resources',
      website: 'https://www.iasp.info/resources/Crisis_Centres/'
    }
  ];

  return (
    <div className="container max-w-4xl px-4 py-16">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-12 text-balance">
        About GriefBridge
      </h1>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-base leading-relaxed">
            <p className="text-pretty">
              GriefBridge was created to provide a safe, warm, and calming space for those navigating the
              profound journey of grief. We understand that losing a loved one is one of life's most
              challenging experiences, and we believe that no one should have to carry that weight alone.
            </p>
            <p className="text-pretty">
              Through compassionate AI companionship, personal journaling, memory preservation, and
              reflective guidance, we offer tools to help you process your emotions, honor your loved one's
              memory, and find moments of peace along the way.
            </p>
            <p className="font-medium text-pretty">
              This app is not a replacement for therapy. It is a companion for the quiet moments between.
            </p>
            <p className="text-pretty">
              If you're experiencing a mental health crisis or need professional support, please reach out
              to the resources listed below. You deserve care, support, and healing.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Support Resources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {resources.map((resource, index) => (
                <div key={index} className="space-y-2 pb-6 border-b last:border-b-0 last:pb-0">
                  <h3 className="font-semibold text-lg">{resource.name}</h3>
                  <p className="text-sm text-muted-foreground">{resource.description}</p>
                  {resource.phone && (
                    <p className="text-sm">
                      <span className="font-medium">Phone:</span>{' '}
                      <a href={`tel:${resource.phone.replace(/\s/g, '')}`} className="text-primary hover:underline">
                        {resource.phone}
                      </a>
                    </p>
                  )}
                  {resource.website && (
                    <a
                      href={resource.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      Visit website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">How to Use GriefBridge</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <div>
              <h3 className="font-semibold mb-2">Your Companion</h3>
              <p className="text-muted-foreground text-pretty">
                Have a conversation with Bridge, our AI grief support companion. Share your thoughts,
                feelings, and memories in a judgment-free space. At the end of each session, receive
                personalized coping suggestions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">My Journal</h3>
              <p className="text-muted-foreground text-pretty">
                Keep track of your grief journey through journal entries. Entries are automatically saved
                from your conversations with Bridge, or you can write manually. Each entry is tagged with
                an emotion to help you understand your emotional patterns.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Memory Space</h3>
              <p className="text-muted-foreground text-pretty">
                Preserve cherished memories of your loved one. Write about a special moment, upload a photo,
                and generate a beautiful letter to them. Download it as a PDF or save it to your journal.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Reflection</h3>
              <p className="text-muted-foreground text-pretty">
                Receive gentle encouragement imagined from your loved one's perspective. Share details about
                them and a current challenge you're facing, and receive a warm, personalized reflection.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
