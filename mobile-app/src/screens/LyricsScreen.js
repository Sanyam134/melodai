import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import axios from 'axios';

const MOODS = ['happy','sad','hype','romantic','melancholic','angry','peaceful','nostalgic'];
const SITUATIONS = ['birthday','breakup','protest','lullaby','anthem','party','wedding','road trip'];
const API = 'http://10.0.2.2:3000'; // Android emulator → WSL localhost

export default function LyricsScreen() {
  const [mood, setMood] = useState(null);
  const [situation, setSituation] = useState(null);
  const [lyrics, setLyrics] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!mood || !situation) return;
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/lyrics`, { mood, situation });
      setLyrics(data.lyrics);
    } catch (e) {
      setLyrics('Error generating lyrics. Check API connection.');
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionLabel}>Select mood</Text>
      <View style={styles.grid}>
        {MOODS.map(m => (
          <TouchableOpacity key={m} style={[styles.chip, mood===m && styles.chipActive]} onPress={() => setMood(m)}>
            <Text style={[styles.chipText, mood===m && styles.chipTextActive]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.sectionLabel}>Select situation</Text>
      <View style={styles.grid}>
        {SITUATIONS.map(s => (
          <TouchableOpacity key={s} style={[styles.chip, situation===s && styles.chipActive]} onPress={() => setSituation(s)}>
            <Text style={[styles.chipText, situation===s && styles.chipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.btn} onPress={generate} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Generate Lyrics</Text>}
      </TouchableOpacity>
      {lyrics ? <View style={styles.lyricsBox}><Text style={styles.lyricsText}>{lyrics}</Text></View> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flex:1, padding:16, backgroundColor:'#0f0f14' },
  sectionLabel:    { color:'#888', fontSize:12, marginTop:16, marginBottom:8, textTransform:'uppercase', letterSpacing:1 },
  grid:            { flexDirection:'row', flexWrap:'wrap', gap:8 },
  chip:            { paddingHorizontal:14, paddingVertical:7, borderRadius:20, borderWidth:1, borderColor:'#333' },
  chipActive:      { backgroundColor:'#7F77DD', borderColor:'#7F77DD' },
  chipText:        { color:'#aaa', fontSize:13 },
  chipTextActive:  { color:'#fff' },
  btn:             { backgroundColor:'#7F77DD', padding:14, borderRadius:10, alignItems:'center', marginTop:20 },
  btnText:         { color:'#fff', fontWeight:'600', fontSize:15 },
  lyricsBox:       { marginTop:20, padding:16, backgroundColor:'#1a1a24', borderRadius:10 },
  lyricsText:      { color:'#e0e0e0', fontSize:14, lineHeight:22, fontFamily:'monospace' }
});
