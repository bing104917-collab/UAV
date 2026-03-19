export const CURRENT_CONFIG = {

  // license 林大

  appId: '159098', // You need to go to the development website to apply.
  appKey: '4c1aef1e2dfe62054b65d065bd28ec7', // You need to go to the development website to apply.
  appLicense: 'htjjMahuoHIEFuW06UkB0IcNmTH25IR/ZwimHE5kDkd3q1BIq1pg4oIhPNwdyJiwUYDn2UIt83Z6tcRZcTq+V3TBE3cJF7AHea6CroK4jseazrR4y6Lp71aQSnKJRR2X89tMGw7k4kBP45QCm1bhT4Et6fQD4nhBcFVdbxe+7f0=', 

  // license 通北

  // appId: '164430', // You need to go to the development website to apply.
  // appKey: '905e360ee1bfe3c970bd84bd28ea7ed', // You need to go to the development website to apply.
  // appLicense: 'kLt4FglDwcWyy16nv+gszz6u/Jtyn5mR96XahJ050tyKRaeauSkIf0DgwKIjFLxlsA5oCI68xv4/ErVxmAzqirs7jlAcuPaK9XMzkFKwHPNrptEqrwLaGeRhgSDX5rJxCXH07qa5O/v2DD9Gv4S9Ch8WPG4k3aXEvi59w0o0FpE=', 

  // http
  baseURL: 'http://10.140.2.9:6789/', // This url must end with "/". Example: 'http://192.168.1.1:6789/'
  websocketURL: 'ws://10.140.2.9:6789/api/v1/ws', // Example: 'ws://192.168.1.1:6789/api/v1/ws'

  
  // livestreaming
  // RTMP  Note: This IP is the address of the streaming server. If you want to see livestream on web page, you need to convert the RTMP stream to WebRTC stream.
  rtmpURL:`rtmp://${import.meta.env.VITE_HOST}:19935/live/`, // Example: 'rtmp://192.168.1.1/live/'
  // GB28181 Note:If you don't know what these parameters mean, you can go to Pilot2 and select the GB28181 page in the cloud platform. Where the parameters same as these parameters.
  gbServerIp: 'Please enter the server ip.',
  gbServerPort: 'Please enter the server port.',
  gbServerId: 'Please enter the server id.',
  gbAgentId: 'Please enter the agent id',
  gbPassword: 'Please enter the agent password',
  gbAgentPort: 'Please enter the local port.',
  gbAgentChannel: 'Please enter the channel.',
  // RTSP
  rtspUserName: 'Please enter the username.',
  rtspPassword: 'Please enter the password.',
  rtspPort: '8554',
  // Agora
  agoraAPPID: 'Please enter the agora app id.',
  agoraToken: 'Please enter the agora temporary token.',
  agoraChannel: 'Please enter the agora channel.',

  // map
  // You can apply on the AMap website.
  amapKey: 'ce399f93ed86a5e61ca7625b4d8c3856',

}
