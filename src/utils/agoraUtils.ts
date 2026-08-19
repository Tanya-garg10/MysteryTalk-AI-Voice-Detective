import AgoraRTC, {
  IAgoraRTCClient,
  IMicrophoneAudioTrack,
  IRemoteAudioTrack,
  IAgoraRTCRemoteUser,
} from 'agora-rtc-sdk-ng';

export const AGORA_APP_ID = import.meta.env.VITE_AGORA_APP_ID || 'b2fa1f25e8344f67b44a2d29b6f6a100';
export const DEFAULT_AGORA_CHANNEL = 'mysterytalk-001';

export interface AgoraState {
  isConnected: boolean;
  channelName: string;
  uid: string | number | null;
  remoteUsersCount: number;
  isMuted: boolean;
  error: string | null;
}

class AgoraVoiceService {
  private client: IAgoraRTCClient | null = null;
  private localAudioTrack: IMicrophoneAudioTrack | null = null;
  private state: AgoraState = {
    isConnected: false,
    channelName: DEFAULT_AGORA_CHANNEL,
    uid: null,
    remoteUsersCount: 0,
    isMuted: false,
    error: null,
  };
  private stateChangeListeners: ((state: AgoraState) => void)[] = [];

  constructor() {
    // Disable noisy Agora SDK logs in production
    AgoraRTC.setLogLevel(2);
  }

  public subscribeState(listener: (state: AgoraState) => void) {
    this.stateChangeListeners.push(listener);
    listener(this.state);
    return () => {
      this.stateChangeListeners = this.stateChangeListeners.filter((l) => l !== listener);
    };
  }

  private updateState(partial: Partial<AgoraState>) {
    this.state = { ...this.state, ...partial };
    this.stateChangeListeners.forEach((l) => l(this.state));
  }

  public getState(): AgoraState {
    return this.state;
  }

  public getAppId(): string {
    return AGORA_APP_ID;
  }

  /**
   * Connect to Agora RTC Channel
   */
  public async joinChannel(channelName: string = DEFAULT_AGORA_CHANNEL, providedToken: string | null = null) {
    try {
      if (this.client) {
        await this.leaveChannel();
      }

      this.updateState({ error: null });

      // Attempt to fetch token from backend generator if not provided
      let rtcToken: string | null = providedToken;
      if (!rtcToken) {
        try {
          const res = await fetch(`/api/agora-token?channelName=${encodeURIComponent(channelName)}`);
          if (res.ok) {
            const data = await res.json();
            if (data.token) {
              rtcToken = data.token;
            }
          }
        } catch {
          // fallback to null token
        }
      }

      this.client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

      // Handle remote user publishing
      this.client.on('user-published', async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
        if (!this.client) return;
        await this.client.subscribe(user, mediaType);

        if (mediaType === 'audio') {
          const remoteAudioTrack = user.audioTrack as IRemoteAudioTrack;
          remoteAudioTrack.play();
        }

        this.updateState({ remoteUsersCount: this.client.remoteUsers.length });
      });

      this.client.on('user-unpublished', () => {
        if (!this.client) return;
        this.updateState({ remoteUsersCount: this.client.remoteUsers.length });
      });

      this.client.on('user-left', () => {
        if (!this.client) return;
        this.updateState({ remoteUsersCount: this.client.remoteUsers.length });
      });

      // Join channel
      const uid = await this.client.join(AGORA_APP_ID, channelName, rtcToken, null);

      // Create local mic audio track
      this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
        encoderConfig: 'speech_standard',
      });

      // Publish local audio
      await this.client.publish([this.localAudioTrack]);

      this.updateState({
        isConnected: true,
        channelName,
        uid,
        remoteUsersCount: this.client.remoteUsers.length,
        isMuted: false,
        error: null,
      });

      console.log(`Agora RTC Connected! App ID: ${AGORA_APP_ID}, Channel: ${channelName}, UID: ${uid}`);
      return uid;
    } catch (err: any) {
      console.error('Failed to join Agora channel:', err);
      let errMsg = err?.message || 'Could not connect to Agora Voice Channel';

      // Detect Agora App Certificate / Token authentication requirement error
      if (
        errMsg.includes('dynamic use static key') ||
        errMsg.includes('CAN_NOT_GET_GATEWAY_SERVER') ||
        err?.code === 'CAN_NOT_GET_GATEWAY_SERVER'
      ) {
        errMsg =
          'Agora Token Authentication Required: Your Agora Project has "Primary Certificate" enabled in Agora Console. To connect, add AGORA_APP_CERTIFICATE in .env or disable "Primary Certificate" in Agora Console -> Project Management.';
      }

      await this.leaveChannel();

      this.updateState({
        isConnected: false,
        error: errMsg,
      });
      throw new Error(errMsg);
    }
  }

  public clearError() {
    this.updateState({ error: null });
  }

  /**
   * Leave Agora Voice Channel
   */
  public async leaveChannel() {
    try {
      if (this.localAudioTrack) {
        this.localAudioTrack.stop();
        this.localAudioTrack.close();
        this.localAudioTrack = null;
      }

      if (this.client) {
        await this.client.leave();
        this.client.removeAllListeners();
        this.client = null;
      }

      this.updateState({
        isConnected: false,
        uid: null,
        remoteUsersCount: 0,
        error: null,
      });
    } catch (err) {
      console.error('Error leaving Agora channel:', err);
    }
  }

  /**
   * Toggle Mute Microphone
   */
  public async toggleMute(): Promise<boolean> {
    if (this.localAudioTrack) {
      const nextMute = !this.state.isMuted;
      await this.localAudioTrack.setEnabled(!nextMute);
      this.updateState({ isMuted: nextMute });
      return nextMute;
    }
    return false;
  }
}

export const agoraVoiceService = new AgoraVoiceService();
