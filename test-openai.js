import OpenAI from 'openai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function testModels() {
  const models = ['gpt-4.1-nano-2025-04-14', 'gpt-4.1-mini-2025-04-14'];
  
  console.log('Testing OpenAI API key:', process.env.OPENAI_API_KEY?.substring(0, 20) + '...');
  
  for (const model of models) {
    try {
      console.log(`\nTesting model: ${model}`);
      
      const response = await openai.chat.completions.create({
        model: model,
        messages: [
          { role: 'user', content: 'Hello, can you respond with just "Working!" to test the connection?' }
        ],
        max_tokens: 10
      });
      
      console.log(`✅ ${model} - SUCCESS:`, response.choices[0].message.content);
    } catch (error) {
      console.log(`❌ ${model} - ERROR:`, error.message);
      console.log('Error details:', error);
    }
  }
}

testModels().catch(console.error);
