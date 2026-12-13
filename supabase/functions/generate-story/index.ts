import { createGenerationHandler } from '../_shared/generationHandler.ts';
import { authorizeGeneration } from '../_shared/supabaseAccess.ts';
import { validateStoryRequest } from '../_shared/requestValidation.ts';
import { generateStory } from '../_shared/storyGeneration.ts';
import { createConfiguredTextProvider } from '../_shared/textProvider.ts';

const provider = createConfiguredTextProvider(name => Deno.env.get(name));

Deno.serve(createGenerationHandler({
  operation: 'generate-story',
  validate: validateStoryRequest,
  authorize: authorizeGeneration,
  assertProviderConfigured: () => provider.assertConfigured(),
  generate: input => generateStory(input, provider),
}));
