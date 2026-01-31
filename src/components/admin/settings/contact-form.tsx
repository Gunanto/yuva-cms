"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle, Switch } from "@/components/ui";
import { contactSettingsSchema, ContactSettingsFormData } from "@/lib/validations";
import { Save, Phone, Clock, MapPin } from "lucide-react";

interface ContactSettingsFormProps {
  initialData: ContactSettingsFormData;
}

const dayNames: Record<string, string> = {
  monday: "Pazartesi",
  tuesday: "Salı",
  wednesday: "Çarşamba",
  thursday: "Perşembe",
  friday: "Cuma",
  saturday: "Cumartesi",
  sunday: "Pazar",
};

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export function ContactSettingsForm({ initialData }: ContactSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ContactSettingsFormData>({
    resolver: zodResolver(contactSettingsSchema),
    defaultValues: initialData,
  });

  const workingHours = watch("workingHours");

  const onSubmit = async (data: ContactSettingsFormData) => {
    setLoading(true);
    setSuccess(false);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to save settings");

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Ayarlar kaydedilemedi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            İletişim Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactEmail">E-posta</Label>
              <Input
                id="contactEmail"
                type="email"
                {...register("contactEmail")}
                error={errors.contactEmail?.message}
                placeholder="info@example.com"
              />
            </div>

            <div>
              <Label htmlFor="contactPhone">Telefon</Label>
              <Input
                id="contactPhone"
                {...register("contactPhone")}
                placeholder="+90 555 555 5555"
              />
            </div>

            <div>
              <Label htmlFor="contactPhone2">Telefon 2 (İsteğe bağlı)</Label>
              <Input
                id="contactPhone2"
                {...register("contactPhone2")}
                placeholder="+90 555 555 5556"
              />
            </div>

            <div>
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input
                id="whatsapp"
                {...register("whatsapp")}
                placeholder="+905555555555"
              />
              <p className="mt-1 text-xs text-gray-500">
                Ülke koduyla birlikte, boşluksuz
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Adres
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="address">Adres</Label>
            <Textarea
              id="address"
              {...register("address")}
              placeholder="Klinik adresi"
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label htmlFor="mapUrl">Harita URL (Google Maps Embed)</Label>
            <Input
              id="mapUrl"
              {...register("mapUrl")}
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Google Maps'ten "Paylaş" &gt; "Harita yerleştir" linkini yapıştırın
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Çalışma Saatleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {days.map((day) => (
              <div
                key={day}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-gray-50"
              >
                <div className="w-24 font-medium text-gray-700">
                  {dayNames[day]}
                </div>

                <div className="flex items-center gap-2 flex-1">
                  <Controller
                    name={`workingHours.${day}.closed`}
                    control={control}
                    render={({ field }) => (
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={!field.value}
                          onChange={(e) => field.onChange(!e.target.checked)}
                        />
                        <span className="text-sm text-gray-600 w-12">
                          {field.value ? "Kapalı" : "Açık"}
                        </span>
                      </div>
                    )}
                  />
                </div>

                {!workingHours?.[day]?.closed && (
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="time"
                      {...register(`workingHours.${day}.open`)}
                      className="w-28"
                    />
                    <span className="text-gray-500">-</span>
                    <Input
                      type="time"
                      {...register(`workingHours.${day}.close`)}
                      className="w-28"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {success && (
          <span className="text-sm text-green-600">Ayarlar kaydedildi!</span>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
