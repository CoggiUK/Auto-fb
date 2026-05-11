import { generateFacebookPost, generateReply } from '../src/services/gemini.service';

// Mock the gemini module since we don't have a real API key in test
jest.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: jest.fn().mockReturnValue({
          generateContent: jest.fn().mockResolvedValue({
            response: {
              text: () => 'Mocked AI Content about Vietnam'
            }
          })
        })
      };
    })
  };
});

describe('Gemini AI Service', () => {
  it('should generate a post about Vietnam', async () => {
    const post = await generateFacebookPost('Du lịch Đà Nẵng');
    expect(post).toBe('Mocked AI Content about Vietnam');
  });

  it('should generate a reply to user message', async () => {
    const reply = await generateReply('Hello');
    expect(reply).toBe('Mocked AI Content about Vietnam');
  });
});
