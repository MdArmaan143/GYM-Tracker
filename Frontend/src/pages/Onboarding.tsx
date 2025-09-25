import { useState } from "react";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

type BasicInfo = {
  fullName: string;
  age: number | '';
  gender: 'Male' | 'Female' | 'Other' | '';
  height: number | '';
  weight: number | '';
  fitnessExperience: 'Beginner' | 'Intermediate' | 'Advanced' | '';
};

type Goals = {
  primaryGoal: 'Weight Loss' | 'Muscle Gain' | 'Endurance' | 'General Fitness' | '';
  targetWeight: number | '';
  weeklyTarget: string;
  specificGoals: string;
};

type Preferences = {
  workoutTime: 'Morning' | 'Evening' | 'Anytime' | '';
  availableDays: string[];
  equipmentAvailable: string[];
  healthConditions?: string;
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [pictureUrl, setPictureUrl] = useState<string>("");

  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    fullName: '', age: '', gender: '', height: '', weight: '', fitnessExperience: ''
  });
  const [goals, setGoals] = useState<Goals>({
    primaryGoal: '', targetWeight: '', weeklyTarget: '3-5 days', specificGoals: ''
  });
  const [preferences, setPreferences] = useState<Preferences>({
    workoutTime: 'Anytime', availableDays: [], equipmentAvailable: [], healthConditions: ''
  });

  const validateStep1 = () => {
    if (!basicInfo.fullName || String(basicInfo.fullName).trim().length < 2) { setErrorMsg("Please enter a valid full name."); return false; }
    if (basicInfo.age === '' || Number(basicInfo.age) < 10 || Number(basicInfo.age) > 100) { setErrorMsg("Age must be between 10 and 100."); return false; }
    if (!basicInfo.gender) { setErrorMsg("Please select your gender."); return false; }
    if (basicInfo.height === '' || Number(basicInfo.height) < 100 || Number(basicInfo.height) > 250) { setErrorMsg("Height must be between 100 and 250 cm."); return false; }
    if (basicInfo.weight === '' || Number(basicInfo.weight) < 30 || Number(basicInfo.weight) > 400) { setErrorMsg("Weight must be between 30 and 400 kg."); return false; }
    if (!basicInfo.fitnessExperience) { setErrorMsg("Please select your fitness experience."); return false; }
    setErrorMsg("");
    return true;
  };

  const validateStep2 = () => {
    if (!goals.primaryGoal) { setErrorMsg("Please choose your primary goal."); return false; }
    if (!goals.weeklyTarget || String(goals.weeklyTarget).trim().length < 3) { setErrorMsg("Please provide a weekly target (e.g., 3-5 days)."); return false; }
    setErrorMsg("");
    return true;
  };

  const validateStep3 = () => {
    if (!preferences.workoutTime) { setErrorMsg("Please select preferred workout time."); return false; }
    if (!preferences.availableDays || preferences.availableDays.length === 0) { setErrorMsg("Please select at least one available day."); return false; }
    if (!preferences.equipmentAvailable) { setErrorMsg("Please select your available equipment (choose 'None' if applicable)."); return false; }
    setErrorMsg("");
    return true;
  };

  const next = () => {
    const ok = step === 1 ? validateStep1() : step === 2 ? validateStep2() : true;
    if (!ok) return;
    setStep((s) => Math.min(3, s + 1));
  };
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const toggleArrayValue = (arr: string[], value: string) => (
    arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]
  );

  const submit = async () => {
    if (!validateStep3()) return;
    setLoading(true);
    try {
      await api.post('/onboarding/complete', {
        basicInfo: {
          ...basicInfo,
          age: Number(basicInfo.age),
          height: Number(basicInfo.height),
          weight: Number(basicInfo.weight)
        },
        goals: {
          ...goals,
          targetWeight: goals.targetWeight === '' ? undefined : Number(goals.targetWeight)
        },
        preferences
      });
      await refreshProfile();
      navigate('/', { state: { firstWelcome: true } });
    } catch (e) {
      setErrorMsg("Something went wrong. Please check your inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  const onPickPicture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const form = new FormData();
    form.append('picture', file);
    setUploading(true);
    setErrorMsg("");
    try {
      const { data } = await api.put('/user/profile-picture', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setPictureUrl(data.profilePicture);
      await refreshProfile();
    } catch (err) {
      setErrorMsg('Failed to upload picture. Try a different image.');
    } finally {
      setUploading(false);
      // reset input value to allow re-uploading same file if desired
      if (e.target) e.target.value = '' as any;
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 lg:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Getting to know you ({step}/3)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {errorMsg && (
            <div className="text-sm text-red-500">{errorMsg}</div>
          )}
          {step === 1 && (
            <div className="space-y-3">
              <div>
                <div className="mb-2 text-sm">Profile picture (optional)</div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center px-3 py-2 rounded-md border cursor-pointer text-sm">
                    <input type="file" accept="image/*" className="hidden" onChange={onPickPicture} />
                    {uploading ? 'Uploading...' : 'Upload picture'}
                  </label>
                  {pictureUrl && (
                    <img src={pictureUrl} alt="Profile" className="h-10 w-10 rounded-full object-cover border" />
                  )}
                </div>
              </div>
              <Input placeholder="Full name" value={basicInfo.fullName} onChange={e => setBasicInfo({ ...basicInfo, fullName: e.target.value })} />
              <Input placeholder="Age" type="number" value={basicInfo.age} onChange={e => setBasicInfo({ ...basicInfo, age: e.target.value === '' ? '' : Number(e.target.value) })} />
              <div className="grid grid-cols-3 gap-2">
                <Button type="button" variant={basicInfo.gender === 'Male' ? 'default' : 'outline'} onClick={() => setBasicInfo({ ...basicInfo, gender: 'Male' })}>Male</Button>
                <Button type="button" variant={basicInfo.gender === 'Female' ? 'default' : 'outline'} onClick={() => setBasicInfo({ ...basicInfo, gender: 'Female' })}>Female</Button>
                <Button type="button" variant={basicInfo.gender === 'Other' ? 'default' : 'outline'} onClick={() => setBasicInfo({ ...basicInfo, gender: 'Other' })}>Other</Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Height (cm)" type="number" value={basicInfo.height} onChange={e => setBasicInfo({ ...basicInfo, height: e.target.value === '' ? '' : Number(e.target.value) })} />
                <Input placeholder="Weight (kg)" type="number" value={basicInfo.weight} onChange={e => setBasicInfo({ ...basicInfo, weight: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Beginner','Intermediate','Advanced'] as const).map(level => (
                  <Button key={level} type="button" variant={basicInfo.fitnessExperience === level ? 'default' : 'outline'} onClick={() => setBasicInfo({ ...basicInfo, fitnessExperience: level })}>{level}</Button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(['Weight Loss','Muscle Gain','Endurance','General Fitness'] as const).map(goal => (
                  <Button key={goal} type="button" variant={goals.primaryGoal === goal ? 'default' : 'outline'} onClick={() => setGoals({ ...goals, primaryGoal: goal })}>{goal}</Button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Target weight (kg)" type="number" value={goals.targetWeight} onChange={e => setGoals({ ...goals, targetWeight: e.target.value === '' ? '' : Number(e.target.value) })} />
                <Input placeholder="Weekly target (e.g. 3-5 days)" value={goals.weeklyTarget} onChange={e => setGoals({ ...goals, weeklyTarget: e.target.value })} />
              </div>
              <Input placeholder="Any specific goals?" value={goals.specificGoals} onChange={e => setGoals({ ...goals, specificGoals: e.target.value })} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(['Morning','Evening','Anytime'] as const).map(t => (
                  <Button key={t} type="button" variant={preferences.workoutTime === t ? 'default' : 'outline'} onClick={() => setPreferences({ ...preferences, workoutTime: t })}>{t}</Button>
                ))}
              </div>
              <div>
                <div className="mb-2 text-sm">Available days</div>
                <div className="grid grid-cols-7 gap-2">
                  {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => (
                    <Button key={d} type="button" variant={preferences.availableDays.includes(d) ? 'default' : 'outline'} onClick={() => setPreferences({ ...preferences, availableDays: toggleArrayValue(preferences.availableDays, d) })}>{d.slice(0,3)}</Button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 text-sm">Equipment available</div>
                <div className="grid grid-cols-3 gap-2">
                  {['Dumbbells','Yoga Mat','None'].map(eq => (
                    <Button key={eq} type="button" variant={preferences.equipmentAvailable.includes(eq) ? 'default' : 'outline'} onClick={() => setPreferences({ ...preferences, equipmentAvailable: toggleArrayValue(preferences.equipmentAvailable, eq) })}>{eq}</Button>
                  ))}
                </div>
              </div>
              <Input placeholder="Health conditions (optional)" value={preferences.healthConditions} onChange={e => setPreferences({ ...preferences, healthConditions: e.target.value })} />
            </div>
          )}

          <div className="flex justify-between">
            <Button type="button" variant="ghost" onClick={prev} disabled={step === 1}>Back</Button>
            {step < 3 ? (
              <Button type="button" onClick={next}>Next</Button>
            ) : (
              <Button type="button" onClick={submit} disabled={loading}>{loading ? 'Finishing...' : 'Finish'}</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


