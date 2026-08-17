export interface TranscriptionResult {
  transcript: string;
  transcriptEnglish: string;
  detectedLanguage: string;
  confidence: number;
}

export interface ISpeechToTextProvider {
  transcribeAudio(audioBufferOrPath: string | Buffer): Promise<TranscriptionResult>;
}

export class MockSpeechToTextProvider implements ISpeechToTextProvider {
  async transcribeAudio(audioBufferOrPath: string | Buffer): Promise<TranscriptionResult> {
    // Deterministic realistic helpline transcripts
    return {
      transcript: "எங்கள் பகுதியில் மூன்று நாட்களாக தண்ணீர் வரவில்லை. 20-க்கும் மேற்பட்ட வீடுகள் பாதிக்கப்பட்டுள்ளன...",
      transcriptEnglish: "No water supply reported for three consecutive days in Anna Nagar affecting 20+ households...",
      detectedLanguage: "Tamil",
      confidence: 0.984
    };
  }
}

export class SpeechToTextFactory {
  static getProvider(): ISpeechToTextProvider {
    return new MockSpeechToTextProvider();
  }
}
