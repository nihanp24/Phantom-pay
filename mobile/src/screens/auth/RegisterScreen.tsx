import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CustomAlert } from '../../components/common/CustomAlert';
import { storage } from '../../services/storage.service';
import { authService } from '../../services/api/auth.service';

export const RegisterScreen: React.FC<any> = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');

  const showAlert = (title: string, message: string) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertVisible(true);
  };

  // Real BIP-39 word list (expanded)
  const [recoveryPhrase] = useState(() => {
    const BIP39_WORDS = [
      'abandon','ability','able','about','above','absent','absorb','abstract',
      'absurd','abuse','access','accident','account','accuse','achieve','acid',
      'acoustic','acquire','across','act','action','actor','actual','adapt',
      'add','addict','address','adjust','admit','adult','advance','advice',
      'aerobic','affair','afford','afraid','again','age','agent','agree',
      'ahead','aim','air','airport','aisle','alarm','album','alcohol',
      'alert','alien','all','alley','allow','almost','alone','alpha',
      'already','also','alter','always','amateur','amazing','among','amount',
      'amused','analyst','anchor','ancient','anger','angle','angry','animal',
      'ankle','announce','annual','another','answer','antenna','antique','anxiety',
      'any','apart','apology','appear','apple','approve','april','arch',
      'arctic','area','arena','argue','arm','armed','armor','army',
      'around','arrange','arrest','arrive','arrow','art','artefact','artist',
      'artwork','ask','aspect','assault','asset','assist','assume','asthma',
      'athlete','atom','attack','attend','attitude','attract','auction','audit',
      'august','aunt','author','auto','autumn','average','avocado','avoid',
      'awake','aware','awesome','awful','awkward','axis','baby','bachelor',
      'bacon','badge','bag','balance','balcony','ball','bamboo','banana',
      'banner','bar','barely','bargain','barrel','base','basic','basket',
      'battle','beach','bean','beauty','because','become','beef','before',
      'begin','behave','behind','believe','below','belt','bench','benefit',
      'best','betray','better','between','beyond','bicycle','bid','bike',
      'bind','biology','bird','birth','bitter','black','blade','blame',
      'blanket','blast','bleak','bless','blind','blood','blossom','blow',
      'blue','blur','blush','board','boat','body','boil','bomb',
      'bone','bonus','book','boost','border','boring','borrow','boss',
      'bottom','bounce','box','boy','bracket','brain','brand','brass',
      'brave','bread','breeze','brick','bridge','brief','bright','bring',
      'brisk','broccoli','broken','bronze','broom','brother','brown','brush',
      'bubble','buddy','budget','buffalo','build','bulb','bulk','bullet',
      'bundle','bunny','burden','burger','burst','bus','business','busy',
      'butter','buyer','buzz','cabbage','cabin','cable','cactus','cage',
      'cake','call','calm','camera','camp','can','canal','cancel',
      'candy','cannon','canoe','canvas','canyon','capable','capital','captain',
      'car','carbon','card','cargo','carpet','carry','cart','case',
      'cash','casino','castle','casual','cat','catalog','catch','category',
      'cattle','caught','cause','caution','cave','ceiling','celery','cement',
      'census','century','cereal','certain','chair','chalk','champion','change',
      'chaos','chapter','charge','chase','cheap','check','cheese','chef',
      'cherry','chest','chicken','chief','child','chimney','choice','choose',
      'chronic','chuckle','chunk','churn','citizen','city','civil','claim',
      'clap','clarify','claw','clay','clean','clerk','clever','click',
      'client','cliff','climb','clinic','clip','clock','clog','close',
      'cloth','cloud','clown','club','clump','cluster','clutch','coach',
      'coast','coconut','code','coffee','coil','coin','collect','color',
      'column','combine','come','comfort','comic','common','company','concert',
      'conduct','confirm','congress','connect','consider','control','convince','cook',
      'cool','copper','copy','coral','core','corn','correct','cost',
      'cotton','couch','country','couple','course','cousin','cover','coyote',
      'crack','cradle','craft','cram','crane','crash','crater','crawl',
      'crazy','cream','credit','creek','crew','cricket','crime','crisp',
      'critic','crop','cross','crouch','crowd','crucial','cruel','cruise',
      'crumble','crush','cry','crystal','cube','culture','cup','cupboard',
      'curious','current','curtain','curve','cushion','custom','cute','cycle',
      'dad','damage','damp','dance','danger','daring','dash','daughter',
      'dawn','day','deal','debate','debris','decade','december','decide',
      'decline','decorate','decrease','deer','defense','define','defy','degree',
      'delay','deliver','demand','demise','denial','dentist','deny','depart',
      'depend','deposit','depth','deputy','derive','describe','desert','design',
      'desk','despair','destroy','detail','detect','develop','device','devote',
      'diagram','dial','diamond','diary','dice','diesel','diet','differ',
      'digital','dignity','dilemma','dinner','dinosaur','direct','dirt','disagree',
      'discover','disease','dish','dismiss','disorder','display','distance','divert',
      'divide','divorce','dizzy','doctor','document','dog','doll','dolphin',
      'domain','donate','donkey','donor','door','dose','double','dove',
      'draft','dragon','drama','drastic','draw','dream','dress','drift',
      'drill','drink','drip','drive','drop','drum','dry','duck',
      'dumb','dune','during','dust','dutch','duty','dwarf','dynamic',
    ];

    const phrase: string[] = [];
    const used = new Set<number>();
    for (let i = 0; i < 12; i++) {
      let index: number;
      do {
        index = Math.floor(Math.random() * BIP39_WORDS.length);
      } while (used.has(index));
      used.add(index);
      phrase.push(BIP39_WORDS[index]);
    }
    return phrase;
  });

  if (step === 1) {
    return (
      <View style={styles.container}>
        <Header
          title="Private Account"
          subtitle="No email. No tracking. Maximum privacy."
          showBack
          onBack={() => navigation.goBack()}
        />
        <ScrollView style={styles.content}>
          <Card style={styles.infoCard}>
            <Text style={styles.infoIcon}>🔒</Text>
            <Text style={typography.h3}>How It Works</Text>
            <Text style={[typography.bodySmall, { marginTop: spacing.sm }]}>
              Your account is secured by a PIN and a recovery phrase.
              No email or phone number is needed.
            </Text>
          </Card>
          <Card style={styles.infoCard}>
            <Text style={styles.infoIcon}>📝</Text>
            <Text style={typography.h3}>What You'll Get</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bullet}>✅ 6-digit PIN for daily access</Text>
              <Text style={styles.bullet}>✅ 12-word recovery phrase (backup)</Text>
              <Text style={styles.bullet}>✅ Biometric login (Face/Fingerprint)</Text>
              <Text style={styles.bullet}>✅ Transfer PIN for sending money</Text>
              <Text style={styles.bullet}>✅ Complete privacy — no personal data stored</Text>
            </View>
          </Card>
          <Card style={styles.warningCard}>
            <Text style={styles.infoIcon}>⚠️</Text>
            <Text style={typography.body}>Important</Text>
            <Text style={[typography.bodySmall, { marginTop: spacing.xs }]}>
              If you lose your PIN AND recovery phrase, your funds cannot be recovered.
            </Text>
          </Card>
        </ScrollView>
        <View style={styles.footer}>
          <Button title="I Understand — Continue" onPress={() => setStep(2)} size="large" />
        </View>
        <CustomAlert visible={alertVisible} title={alertTitle} message={alertMessage} onClose={() => setAlertVisible(false)} />
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={styles.container}>
        <Header title="Recovery Phrase" subtitle="Write these 12 words down on paper" showBack onBack={() => setStep(1)} />
        <ScrollView style={styles.content}>
          <Card style={styles.warningCard}>
            <Text style={styles.warningText}>⚠️ WRITE THIS DOWN ON PAPER. Never screenshot.</Text>
          </Card>
          <Card style={styles.phraseCard}>
            <View style={styles.phraseGrid}>
              {recoveryPhrase.map((word, index) => (
                <View key={index} style={styles.wordBox}>
                  <Text style={styles.wordNumber}>{index + 1}</Text>
                  <Text style={styles.wordText}>{word}</Text>
                </View>
              ))}
            </View>
          </Card>
        </ScrollView>
        <View style={styles.footer}>
          <Button title="I've Written It Down" onPress={() => setStep(3)} size="large" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Set Your PIN" subtitle="Create a 6-digit PIN" showBack onBack={() => setStep(2)} />
      <View style={styles.content}>
        <PinSetup
          isLoading={isLoading}
          onComplete={async (pin) => {
            setIsLoading(true);
            try {
              const deviceId = 'device-' + Date.now() + '-' + Math.random().toString(36).slice(2);
              await authService.register({
                deviceId,
                pin,
                deviceName: 'Phantom Pay Device',
              });
              await storage.setItem('deviceId', deviceId);
              navigation.navigate('TransferPinSetup', { loginPin: pin, recoveryPhrase });
            } catch (error) {
              console.log('Backend registration failed, continuing locally');
              navigation.navigate('TransferPinSetup', { loginPin: pin, recoveryPhrase });
            }
            setIsLoading(false);
          }}
        />
      </View>
      <CustomAlert visible={alertVisible} title={alertTitle} message={alertMessage} onClose={() => setAlertVisible(false)} />
    </View>
  );
};

const PinSetup: React.FC<{ onComplete: (pin: string) => void; isLoading: boolean }> = ({ onComplete, isLoading }) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [stage, setStage] = useState<'create' | 'confirm'>('create');
  const [alertVisible, setAlertVisible] = useState(false);

  const handleDigit = (digit: string) => {
    if (isLoading) return;
    if (stage === 'create') {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 6) setStage('confirm');
    } else {
      const newConfirm = confirmPin + digit;
      setConfirmPin(newConfirm);
      if (newConfirm.length === 6) {
        if (newConfirm === pin) {
          onComplete(pin);
        } else {
          setAlertVisible(true);
          setPin('');
          setConfirmPin('');
          setStage('create');
        }
      }
    }
  };

  const handleDelete = () => {
    if (stage === 'create') setPin(pin.slice(0, -1));
    else setConfirmPin(confirmPin.slice(0, -1));
  };

  const currentPin = stage === 'create' ? pin : confirmPin;

  return (
    <View style={pinStyles.container}>
      <Text style={typography.h3}>
        {isLoading ? 'Creating account...' : stage === 'create' ? 'Create PIN' : 'Confirm PIN'}
      </Text>
      <Text style={[typography.bodySmall, { marginTop: spacing.sm }]}>
        {stage === 'create' ? 'Choose a 6-digit PIN' : 'Enter same PIN again'}
      </Text>
      <View style={pinStyles.dotsRow}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[pinStyles.dot, i < currentPin.length && pinStyles.dotFilled]} />
        ))}
      </View>
      <View style={pinStyles.numpad}>
        {[['1','2','3'],['4','5','6'],['7','8','9'],['','0','⌫']].map((row, ri) => (
          <View key={ri} style={pinStyles.numpadRow}>
            {row.map((digit, di) => (
              <View key={di} style={pinStyles.numpadKeyWrapper}>
                {digit !== '' ? (
                  <Text style={pinStyles.numpadKey} onPress={() => digit === '⌫' ? handleDelete() : handleDigit(digit)}>{digit}</Text>
                ) : <View style={pinStyles.numpadEmpty} />}
              </View>
            ))}
          </View>
        ))}
      </View>
      <CustomAlert visible={alertVisible} title="Mismatch" message="PINs don't match. Try again." onClose={() => setAlertVisible(false)} />
    </View>
  );
};

const pinStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.screenPadding },
  dotsRow: { flexDirection: 'row', marginVertical: spacing.xl, gap: spacing.md },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.primary },
  dotFilled: { backgroundColor: colors.primary },
  numpad: { marginTop: spacing.lg },
  numpadRow: { flexDirection: 'row', justifyContent: 'center' },
  numpadKeyWrapper: { width: 80, height: 60, alignItems: 'center', justifyContent: 'center' },
  numpadKey: { fontSize: 28, color: colors.textPrimary, fontWeight: '600', width: 60, height: 60, textAlign: 'center', lineHeight: 60 },
  numpadEmpty: { width: 60, height: 60 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.screenPadding },
  infoCard: { marginBottom: spacing.md, alignItems: 'center' },
  infoIcon: { fontSize: 40, marginBottom: spacing.sm },
  bulletList: { marginTop: spacing.md, width: '100%' },
  bullet: { ...typography.bodySmall, marginBottom: spacing.xs },
  warningCard: { marginBottom: spacing.md, borderColor: colors.warning, alignItems: 'center' },
  warningText: { color: colors.warning, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  phraseCard: { marginBottom: spacing.md },
  phraseGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  wordBox: { width: '30%', backgroundColor: colors.backgroundInput, borderRadius: spacing.borderRadiusSmall, padding: spacing.sm, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center' },
  wordNumber: { color: colors.textMuted, fontSize: 11, marginRight: spacing.xs, width: 18 },
  wordText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  footer: { padding: spacing.screenPadding, paddingBottom: spacing.xxl },
});