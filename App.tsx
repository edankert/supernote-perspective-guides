/**
 * Plugin screen. Opened by either button; shows the fan controls or the lasso inspector.
 * @format
 */

import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_INSPECT} from './src/buttons';
import {onePointFan} from './src/perspective';
import {
  PEN_COLOR,
  PEN_WIDTH_MIN,
  drawSegments,
  readCurrentPage,
  readLassoGeometries,
  type DrawReport,
  type PageInfo,
} from './src/supernote';

const LINE_COUNTS = [12, 24, 48];
/** The two greys the SDK offers; dark grey is the default since the first device run (light grey was too faint). */
const SHADES = [
  {label: 'Dark grey', penColor: PEN_COLOR.darkGray},
  {label: 'Light grey', penColor: PEN_COLOR.lightGray},
];
/** Where the vanishing point sits, as a fraction of the page: centred, a little above the middle. */
const VP_FRACTION = {x: 0.5, y: 0.4};

function App(): React.JSX.Element {
  const [mode, setMode] = useState<'draw' | 'inspect'>('draw');
  const [page, setPage] = useState<PageInfo | null>(null);
  const [count, setCount] = useState(24);
  const [shade, setShade] = useState(SHADES[0]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<DrawReport | null>(null);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const sub = PluginManager.registerButtonListener({
      onButtonPress: (event: {id: number}) => {
        setReport(null);
        setMessage('');
        if (event.id === BUTTON_INSPECT) {
          setMode('inspect');
          readLassoGeometries().then(setMessage, (e: Error) => setMessage(e.message));
        } else {
          setMode('draw');
          readCurrentPage().then(setPage, (e: Error) => setMessage(e.message));
        }
      },
    });
    return () => sub.remove();
  }, []);

  const draw = useCallback(async () => {
    if (!page) {
      return;
    }
    setBusy(true);
    setMessage('Drawing…');
    try {
      const vp = {x: page.size.width * VP_FRACTION.x, y: page.size.height * VP_FRACTION.y};
      const segments = onePointFan(page.size, vp, count);
      setReport(await drawSegments(segments, {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN}));
      setMessage('Done. Close this screen to see the lines.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, count, shade]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.close} onPress={() => PluginManager.closePluginView()}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      {mode === 'inspect' ? (
        <ScrollView style={styles.body}>
          <Text style={styles.title}>Selected shapes (raw JSON)</Text>
          <Text style={styles.mono}>{message}</Text>
        </ScrollView>
      ) : (
        <View style={styles.body}>
          <Text style={styles.title}>One-point perspective</Text>
          <Text style={styles.text}>
            {page
              ? `Page ${page.page + 1}: ${page.size.width} × ${page.size.height} px`
              : 'Reading the current page…'}
          </Text>

          <Text style={styles.label}>Number of lines</Text>
          <View style={styles.row}>
            {LINE_COUNTS.map(n => (
              <Pressable
                key={n}
                style={[styles.choice, n === count && styles.choiceOn]}
                onPress={() => setCount(n)}>
                <Text style={[styles.text, n === count && styles.choiceOnText]}>{n}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Line colour</Text>
          <View style={styles.row}>
            {SHADES.map(s => (
              <Pressable
                key={s.label}
                style={[styles.choice, s === shade && styles.choiceOn]}
                onPress={() => setShade(s)}>
                <Text style={[styles.text, s === shade && styles.choiceOnText]}>{s.label}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={[styles.button, (!page || busy) && styles.disabled]} disabled={!page || busy} onPress={draw}>
            <Text style={styles.buttonText}>Draw fan</Text>
          </Pressable>

          {report && (
            <Text style={styles.mono}>
              {`lines requested: ${report.requested}
inserted:        ${report.inserted}
failed:          ${report.failed}
total time:      ${report.totalMs} ms
per line (avg):  ${report.requested ? Math.round(report.totalMs / report.requested) : 0} ms
slowest line:    ${report.slowestMs} ms${report.firstError ? '\nfirst error:     ' + report.firstError : ''}`}
            </Text>
          )}
          {message !== '' && <Text style={styles.text}>{message}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#ffffff'},
  close: {position: 'absolute', top: 12, right: 12, padding: 12, zIndex: 1},
  closeText: {fontSize: 28, color: '#000000'},
  body: {padding: 32, marginTop: 24},
  title: {fontSize: 32, fontWeight: '700', color: '#000000', marginBottom: 16},
  label: {fontSize: 22, color: '#000000', marginTop: 24, marginBottom: 8},
  text: {fontSize: 22, color: '#000000'},
  mono: {fontSize: 20, fontFamily: 'monospace', color: '#000000', marginTop: 24},
  row: {flexDirection: 'row', gap: 12},
  choice: {borderWidth: 2, borderColor: '#000000', paddingVertical: 10, paddingHorizontal: 24},
  choiceOn: {backgroundColor: '#000000'},
  choiceOnText: {color: '#ffffff'},
  button: {marginTop: 32, borderWidth: 3, borderColor: '#000000', padding: 18, alignItems: 'center'},
  buttonText: {fontSize: 24, fontWeight: '700', color: '#000000'},
  disabled: {opacity: 0.4},
});

export default App;
