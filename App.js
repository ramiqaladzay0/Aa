import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, SafeAreaView, StatusBar, ScrollView, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

const FIRST_TITLE = 'یەک ساڵ!!!!';
const SECOND_TITLE = 'چیە خۆت لێ زیادە!!!!';

async function requestPermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('focus-reminders', {
      name: 'Focus reminders', importance: Notifications.AndroidImportance.MAX,
      sound: 'focus-alert.wav', vibrationPattern: [0, 300, 150, 300]
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const result = await Notifications.requestPermissionsAsync();
  return result.granted;
}

async function scheduleReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  // Wall-clock half-hour cadence: :00 and :30. The second alert follows at :01 and :31.
  // If activated within the minute immediately after a boundary, the next cycle is used.
  const now = new Date();
  const nextBoundary = new Date(now);
  nextBoundary.setSeconds(0, 0);
  const minute = now.getMinutes();
  const boundaryMinute = minute < 30 ? 30 : 0;
  nextBoundary.setMinutes(boundaryMinute);
  if (boundaryMinute === 0 && minute >= 30) nextBoundary.setHours(nextBoundary.getHours() + 1);
  if (nextBoundary.getTime() - now.getTime() < 60000) nextBoundary.setMinutes(nextBoundary.getMinutes() + 30);

  const firstMinute = nextBoundary.getMinutes();
  const secondMinute = (firstMinute + 1) % 60;
  const firstHour = nextBoundary.getHours();
  const secondHour = secondMinute === 0 ? (firstHour + 1) % 24 : firstHour;

  const firstContent = { title: FIRST_TITLE, body: 'ئێستا کاتی گەڕانەوە بۆ خوێندنەوەیە. 📚', sound: 'focus-alert.wav', ...(Platform.OS === 'android' ? { channelId: 'focus-reminders' } : {}) };
  const secondContent = { title: SECOND_TITLE, body: 'مۆبایل دابنێ و بگەڕێوە بۆ ئامانجەکەت. 🎯', sound: 'focus-alert.wav', ...(Platform.OS === 'android' ? { channelId: 'focus-reminders' } : {}) };

  // Two repeating calendar triggers keep the 30-minute cadence without a server.
  const firstMinutes = [...new Set([firstMinute, (firstMinute + 30) % 60])];
  const secondMinutes = firstMinutes.map(m => (m + 1) % 60);
  for (const m of firstMinutes) {
    await Notifications.scheduleNotificationAsync({ content: firstContent, trigger: { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour: m < firstMinute ? (firstHour + 1) % 24 : firstHour, minute: m, second: 0, repeats: true } });
  }
  for (const m of secondMinutes) {
    const hour = m === 0 ? (firstHour + 1) % 24 : (m < firstMinute ? (firstHour + 1) % 24 : firstHour);
    await Notifications.scheduleNotificationAsync({ content: secondContent, trigger: { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour, minute: m, second: 0, repeats: true } });
  }
}

export default function App() {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState('ئامادەیە بۆ دەستپێکردن');
  const [permission, setPermission] = useState(null);

  useEffect(() => {
    (async () => {
      const p = await Notifications.getPermissionsAsync();
      setPermission(p.granted);
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      if (scheduled.length > 0) { setEnabled(true); setStatus('بیرخەرەوەکان چالاکن'); }
    })();
  }, []);

  const start = async () => {
    const ok = await requestPermission();
    setPermission(ok);
    if (!ok) { setStatus('تکایە مۆڵەتی نۆتیفیکەیشن لە Settings چالاک بکە.'); return; }
    await scheduleReminders();
    setEnabled(true);
    setStatus('چالاکە — هەر نیو سەعاتێک جارێک');
  };
  const stop = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    setEnabled(false);
    setStatus('بیرخەرەوەکان وەستاندران');
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.top}><Text style={s.eyebrow}>YOUR FUTURE IS WAITING</Text><Text style={s.brand}>FOCUS <Text style={s.brandRed}>30</Text></Text><Text style={s.sub}>هەر نیو سەعاتێک، هۆشیار ببەوە.</Text></View>
        <View style={s.clockCard}>
          <Text style={s.clockEmoji}>⏰</Text><Text style={s.big}>30</Text><Text style={s.minutes}>MINUTES</Text>
          <View style={s.line}/><Text style={s.message}>مۆبایلەکەت دابنێ.</Text><Text style={s.messageSmall}>ئامانجەکەت چاوەڕێتە.</Text>
        </View>
        <View style={s.alertCard}><View style={s.dot}/><View style={{flex:1}}><Text style={s.alertTitle}>یەک ساڵ!!!!</Text><Text style={s.alertCaption}>ئاگادارکردنەوەی یەکەم</Text></View><Text style={s.bell}>♬</Text></View>
        <View style={s.alertCard2}><View style={s.dot2}/><View style={{flex:1}}><Text style={s.alertTitle2}>چیە خۆت لێ زیادە!!!!</Text><Text style={s.alertCaption}>یەک خولەک دواتر</Text></View><Text style={s.bell}>♬</Text></View>
        <Pressable onPress={enabled ? stop : start} style={({pressed})=>[s.button, enabled && s.stopButton, pressed && {opacity:.8}]}>
          <Text style={s.buttonText}>{enabled ? 'وەستاندنی بیرخەرەوە' : 'دەستپێکردن'}</Text>
        </Pressable>
        <Text style={s.status}>{status}</Text>
        <View style={s.note}><Text style={s.noteTitle}>بۆ پۆلی ١٢ ❤️</Text><Text style={s.noteText}>هەر ئاگادارکردنەوەیەک بیرت دەخاتەوە کە کاتت گرانبەهایە. هەوڵ بدە، ئەنجامەکە دەبێتە شانازی.</Text></View>
        <Text style={s.footer}>by rami</Text>
        <Text style={s.tiny}>OFFLINE REMINDERS • NO ACCOUNT • NO SERVER</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#08090d'}, container:{paddingHorizontal:22,paddingTop:30,paddingBottom:30,alignItems:'stretch'},
  top:{alignItems:'center',marginBottom:26}, eyebrow:{color:'#a7a7b4',fontSize:10,letterSpacing:3,fontWeight:'700'}, brand:{color:'#f5f2ed',fontSize:37,fontWeight:'900',letterSpacing:2,marginTop:7}, brandRed:{color:'#ff344d'}, sub:{color:'#b9b7c2',fontSize:15,marginTop:7},
  clockCard:{borderWidth:1,borderColor:'#3c2028',borderRadius:28,backgroundColor:'#111017',alignItems:'center',paddingVertical:25,shadowColor:'#ff2345',shadowOpacity:.18,shadowRadius:24,elevation:8}, clockEmoji:{fontSize:32},big:{fontSize:88,color:'#ff4358',fontWeight:'900',lineHeight:100},minutes:{color:'#d5a66b',fontSize:11,letterSpacing:5,fontWeight:'800'},line:{height:1,width:'60%',backgroundColor:'#40242c',marginVertical:20},message:{color:'#fff',fontSize:22,fontWeight:'800'},messageSmall:{color:'#a9a5b0',fontSize:14,marginTop:5},
  alertCard:{flexDirection:'row',alignItems:'center',gap:13,backgroundColor:'#17131a',borderColor:'#682431',borderWidth:1,borderRadius:17,padding:15,marginTop:20},alertCard2:{flexDirection:'row',alignItems:'center',gap:13,backgroundColor:'#17131a',borderColor:'#69502b',borderWidth:1,borderRadius:17,padding:15,marginTop:10},dot:{width:10,height:10,borderRadius:10,backgroundColor:'#ff354e'},dot2:{width:10,height:10,borderRadius:10,backgroundColor:'#e6b56a'},alertTitle:{color:'#fff',fontSize:18,fontWeight:'900',textAlign:'right'},alertTitle2:{color:'#fff',fontSize:16,fontWeight:'900',textAlign:'right'},alertCaption:{color:'#9995a1',fontSize:11,marginTop:4,textAlign:'right'},bell:{color:'#e7b76e',fontSize:22},
  button:{backgroundColor:'#ff344d',borderRadius:17,paddingVertical:18,alignItems:'center',marginTop:24,shadowColor:'#ff344d',shadowOpacity:.3,shadowRadius:15,elevation:5},stopButton:{backgroundColor:'#29242d',borderColor:'#6b3c48',borderWidth:1},buttonText:{color:'#fff',fontSize:17,fontWeight:'900'},status:{color:'#d8b47b',fontSize:12,textAlign:'center',marginTop:13},note:{backgroundColor:'#111017',borderRadius:17,padding:16,marginTop:24,borderLeftWidth:3,borderLeftColor:'#d6a35d'},noteTitle:{color:'#e8bd7d',fontWeight:'900',fontSize:16,textAlign:'right'},noteText:{color:'#b9b4c0',fontSize:13,lineHeight:23,textAlign:'right',marginTop:7},footer:{color:'#77717f',textAlign:'center',fontSize:12,letterSpacing:2,marginTop:30},tiny:{color:'#45414b',fontSize:8,textAlign:'center',letterSpacing:2,marginTop:7}
});
