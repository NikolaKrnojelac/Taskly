import { REMINDER_OPTIONS } from "@/constants/reminders";
import { COLOR_OPTIONS, TASK_COLORS } from "@/constants/taskColors";
import { requestNotificationPermission } from "@/services/notifications";
import type { Task, TaskDraft } from "@/types/task";
import { atTime, formatDateLabel, formatTime } from "@/utils/date";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Alert,
  Keyboard,
  Linking,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { PressableScale } from "../ui/PressableScale";

type Panel = "datetime" | "reminder" | "color" | null;

type ActionButtonProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  active: boolean;
  onPress: () => void;
};

function ActionButton({ icon, label, active, onPress }: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
    >
      <Ionicons name={icon} size={28} color={active ? "#284B63" : "#94A3B8"} />
    </Pressable>
  );
}

type Props = {
  onSubmit: (draft: TaskDraft) => void;
  onClose: () => void;
  initialTask?: Task;
  defaultDate: Date;
};

export function TaskComposer({
  onSubmit,
  onClose,
  initialTask,
  defaultDate,
}: Props) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [notes, setNotes] = useState(initialTask?.notes ?? "");
  const [color, setColor] = useState<string>(
    initialTask?.color ?? TASK_COLORS.teal,
  );
  const [dueAt, setDueAt] = useState<Date | null>(
    initialTask?.dueAt ? new Date(initialTask.dueAt) : null,
  );
  const [reminderMinutes, setReminderMinutes] = useState<number | null>(
    initialTask?.reminderMintes ?? null,
  );
  const [panel, setPanel] = useState<Panel>(null);

  const titleRef = useRef<TextInput>(null);

  useEffect(() => {
    if (initialTask) return;
    const timer = setTimeout(() => titleRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, [initialTask]);

  const canSave = title.trim().length > 0;

  const submit = () => {
    if (!canSave) return;
    onSubmit({
      title: title.trim(),
      notes: notes.trim(),
      color,
      dueAt: dueAt ? dueAt.toISOString() : null,
      reminderMintes: dueAt ? reminderMinutes : null,
    });
  };

  const togglePanel = (next: Exclude<Panel, null>) => {
    Keyboard.dismiss();
    setPanel((current) => (current === next ? null : next));
  };

  const openDatePicker = () => {
    if (Platform.OS !== "android") {
      togglePanel("datetime");
      return;
    }

    Keyboard.dismiss();
    const start = dueAt ?? atTime(defaultDate, 9);

    DateTimePickerAndroid.open({
      value: start,
      mode: "date",
      onValueChange: (_event, picked) => {
        const withDate = atTime(picked, start.getHours(), start.getMinutes());
        setDueAt(withDate);

        DateTimePickerAndroid.open({
          value: withDate,
          mode: "time",
          is24Hour: true,
          onValueChange: (_timeEvent, pickedTime) => {
            setDueAt(
              atTime(withDate, pickedTime.getHours(), pickedTime.getMinutes()),
            );
          },
        });
      },
    });
  };

  const clearDue = () => {
    setDueAt(null);
    setReminderMinutes(null);
    if (panel === "datetime") setPanel(null);
  };

  return (
    <View className="rounded-2xl border border-border px-5 py-4">
      <View className="flex-row">
        <View
          className="mr-4 w-1 rounded-full"
          style={{ backgroundColor: color }}
        />

        <View className="flex-1">
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor="#B4B4B4"
            ref={titleRef}
            returnKeyType="done"
            onSubmitEditing={submit}
            className="p-0 font-sans-medium text-lg text-foreground"
          />
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Notes"
            placeholderTextColor="#CBD5E1"
            multiline
            textAlignVertical="top"
            className="mt-1 min-h-[40px] p-0 font-sans text-base text-foreground"
          />

          {dueAt ? (
            <Pressable
              onPress={clearDue}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Remove date"
              className="mt-3 flex-row items-center gap-1.5 self-start rounded-full border border-inactive px-3 py-1.5"
            >
              <Text className="font-sans-medium text-sm text-muted">
                {`${formatDateLabel(dueAt)} · ${formatTime(dueAt)}`}
              </Text>
              <Ionicons name="close" size={14} color="#787774" />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="ml-3 h-8 w-8 items-center justify-center self-start"
        >
          <Ionicons name="close" size={22} color="#94A3B8" />
        </Pressable>
      </View>

      <View className="mt-6 flex-row items-center">
        <View className="flex-1 flex-row gap-5">
          <ActionButton
            icon="calendar-outline"
            label="Set date and time"
            active={dueAt !== null || panel === "datetime"}
            onPress={openDatePicker}
          />
          <ActionButton
            icon="notifications-outline"
            label="Set reminder"
            active={reminderMinutes !== null || panel === "reminder"}
            onPress={() => togglePanel("reminder")}
          />
          <ActionButton
            icon="color-palette-outline"
            label="Pick color"
            active={panel === "color"}
            onPress={() => togglePanel("color")}
          />
        </View>

        {canSave ? (
          <PressableScale
            onPress={submit}
            disabled={!canSave}
            accessibilityRole="button"
            accessibilityLabel="Save task"
            accessibilityState={{ disabled: !canSave }}
            className={`h-10 w-10 items-center justify-center rounded-full bg-primary`}
          >
            <Ionicons name="checkmark" size={22} color="#FFFFFF" />
          </PressableScale>
        ) : null}
      </View>

      {panel === "datetime" ? (
        <DateTimePicker
          value={dueAt ?? atTime(defaultDate, 9)}
          mode="datetime"
          display="inline"
          onValueChange={(_event, date) => setDueAt(date)}
        />
      ) : null}

      {panel === "reminder" ? (
        dueAt ? (
          <View className="mt-4 flex-row flex-wrap gap-2">
            {REMINDER_OPTIONS.map((option) => {
              const selected = reminderMinutes === option.minutes;
              return (
                <Pressable
                  key={option.label}
                  onPress={async () => {
                    setReminderMinutes(option.minutes);
                    setPanel(null);

                    if (option.minutes === null) return;

                    const allowed = await requestNotificationPermission();

                    if (!allowed)
                      Alert.alert(
                        "Notifications are off!",
                        "Turn them on in sytem settings to get reminders!",
                        [
                          {
                            text: "Not now",
                            style: "cancel",
                          },
                          {
                            text: "Open settings",
                            onPress: () => Linking.openSettings(),
                          },
                        ],
                      );
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`rounded-full border px-4 py-2 ${
                    selected ? "border-primary bg-primary" : "border-inactive"
                  }`}
                >
                  <Text
                    className={`font-sans-medium text-sm ${
                      selected ? "text-white" : "text-foreground"
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text className="mt-4 font-sans text-sm text-muted">
            Set a date and time first.
          </Text>
        )
      ) : null}

      {panel === "color" ? (
        <View className="mt-4 flex-row flex-wrap gap-2">
          {COLOR_OPTIONS.map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                setColor(option);
                setPanel(null);
              }}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Pick color"
              accessibilityState={{ selected: option === color }}
              className={`h-9 w-9 items-center justify-center rounded-full border-2 ${
                option === color ? "border-foreground" : "border-transparent"
              }`}
            >
              <View
                className="h-6 w-6 rounded-full"
                style={{ backgroundColor: option }}
              />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
