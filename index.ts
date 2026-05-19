const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const STT_ENDPOINT =
  'https://app-bjkyl7ln0dmp-api-DY8MNQoqOnMa.gateway.appmedo.com/v1/audio/transcriptions';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('INTEGRATIONS_API_KEY');
    if (!apiKey) throw new Error('INTEGRATIONS_API_KEY not configured');

    // Client sends multipart/form-data with a `file` field (audio blob)
    const incoming = await req.formData();
    const audioFile = incoming.get('file');

    if (!audioFile || !(audioFile instanceof File)) {
      return new Response(
        JSON.stringify({ error: 'Missing audio file in form data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build a new FormData to forward to LemonFox
    const formData = new FormData();
    formData.append('file', audioFile, audioFile.name || 'recording.webm');
    formData.append('response_format', 'json');

    // Optional: guide the model to grief/memory context for better accuracy
    formData.append(
      'prompt',
      'Personal memory, names, emotions, places. Clear emotional speech.'
    );

    const upstream = await fetch(STT_ENDPOINT, {
      method: 'POST',
      headers: {
        // DO NOT set Content-Type — let fetch fill in the multipart boundary
        'X-Gateway-Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error('STT upstream error:', upstream.status, errText);
      throw new Error(`Transcription failed: ${upstream.status}`);
    }

    const result = await upstream.json();

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('speech-to-text error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
