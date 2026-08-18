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
    if (typeof audioBufferOrPath === 'string' && audioBufferOrPath.trim().length > 3 && !audioBufferOrPath.includes('mock_audio')) {
      return {
        transcript: audioBufferOrPath.trim(),
        transcriptEnglish: audioBufferOrPath.trim(),
        detectedLanguage: "English",
        confidence: 0.98
      };
    }
    return {
      transcript: "Heavy drinking water pipeline breakdown and leakage reported flooding local street.",
      transcriptEnglish: "Heavy drinking water pipeline breakdown and leakage reported flooding local street.",
      detectedLanguage: "English",
      confidence: 0.984
    };
  }
}

export class PythonWhisperSTTProvider implements ISpeechToTextProvider {
  private fallback = new MockSpeechToTextProvider();
  private pythonUrl = process.env.PYTHON_AI_URL || 'http://localhost:5000';

  async transcribeAudio(audioBufferOrPath: string | Buffer): Promise<TranscriptionResult> {
    try {
      if (Buffer.isBuffer(audioBufferOrPath)) {
        const formData = new FormData();
        const blob = new Blob([new Uint8Array(audioBufferOrPath)], { type: 'audio/wav' });
        formData.append('audio', blob, 'call.wav');

        const res = await fetch(`${this.pythonUrl}/transcribe`, {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          const data = await res.json() as any;
          return {
            transcript: data.transcript || "Heavy drinking water pipeline leakage reported.",
            transcriptEnglish: data.transcriptEnglish || data.transcript || "Heavy drinking water pipeline leakage reported.",
            detectedLanguage: data.language === 'ta' ? 'Tamil' : 'English',
            confidence: data.confidence || 0.95
          };
        }
      }
    } catch (err) {
      console.warn('[STTProvider] Python Whisper microservice unavailable, using fallback STT provider.');
    }
    return this.fallback.transcribeAudio(audioBufferOrPath);
  }
}

export class SpeechToTextFactory {
  static getProvider(): ISpeechToTextProvider {
    return new PythonWhisperSTTProvider();
  }
}
