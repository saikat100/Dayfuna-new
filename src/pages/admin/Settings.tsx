import { useState } from 'react'
import { Save, Globe, DollarSign, AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ToggleSwitch } from '@/components/admin/controls'

// TODO: Replace mock state with API calls:
//   GET /admin/settings → fetchPlatformSettings()
//   PUT /admin/settings → savePlatformSettings(payload)
// Each card should call its respective endpoint on save.

// ─── General Card ─────────────────────────────────────────────────────

function GeneralSettingsCard() {
  // TODO: fetch initial values from API
  const [siteName, setSiteName] = useState('Dayfuna')
  const [tagline, setTagline] = useState('Find and book stays and travel with ease')
  const [supportEmail, setSupportEmail] = useState('support@dayfuna.com')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ siteName, tagline, supportEmail })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
            <Globe className="w-4 h-4 text-teal-600" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">General</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <Input
            label="Site name"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Site name"
          />
          <Input
            label="Tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="A short line about Dayfuna"
          />
          <Input
            label="Support email"
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            placeholder="support@example.com"
          />

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save changes
            </Button>
            {saved && (
              <span className="text-sm text-parrot-800 font-medium" role="status">Saved in this preview only</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Platform commission Card ──────────────────────────────────────────────────

function CommissionSettingsCard() {
  // TODO: fetch initial value from API
  const [commissionRate, setCommissionRate] = useState<number>(10)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ commissionRate })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-parrot-100 flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-parrot-800" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">Platform commission</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <div>
            <Input
              label="Commission rate (%)"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={commissionRate}
              onChange={(e) => setCommissionRate(Number(e.target.value))}
              placeholder="10"
            />
            <p className="mt-1.5 text-xs text-slate-600">
              This percentage is applied to all completed bookings as the platform commission.
              Hosts and agencies receive the remaining amount after the commission is deducted.
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Example:</span> On a booking of 10,000, Dayfuna
              receives{' '}
              <span className="font-semibold text-parrot-800">
                {((10000 * commissionRate) / 100).toLocaleString('en-US')}
              </span>{' '}
              and the host or agency receives{' '}
              <span className="font-semibold text-teal-800">
                {(10000 - (10000 * commissionRate) / 100).toLocaleString('en-US')}
              </span>
              .
            </p>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save changes
            </Button>
            {saved && (
              <span className="text-sm text-parrot-800 font-medium" role="status">Saved in this preview only</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Maintenance Settings Card ─────────────────────────────────────────────────

function MaintenanceSettingsCard() {
  // TODO: fetch initial value from API
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ maintenanceMode })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-marigold-100 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-marigold-800" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">Maintenance Mode</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <div className="flex items-start gap-4">
            <ToggleSwitch
              checked={maintenanceMode}
              onChange={setMaintenanceMode}
              disabled={saving}
              label="Maintenance mode"
              showText={false}
            />
            <div>
              <p className="text-sm font-medium text-slate-800">
                {maintenanceMode ? 'Maintenance Mode is ON' : 'Maintenance Mode is OFF'}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                When enabled, all public-facing pages will display a maintenance message.
                Admin and host dashboards remain accessible.
              </p>
            </div>
          </div>

          {maintenanceMode && (
            <div className="flex items-start gap-3 bg-marigold-50 border border-marigold-200 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-marigold-800 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-marigold-800">
                <span className="font-semibold">Warning:</span> Enabling maintenance mode will
                prevent guests from using the platform. Only enable this for
                scheduled maintenance windows.
              </p>
            </div>
          )}

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              variant={maintenanceMode ? 'destructive' : 'default'}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save changes
            </Button>
            {saved && (
              <span className="text-sm text-parrot-800 font-medium" role="status">Saved in this preview only</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AdminSettings() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform settings"
        description="Global site preferences"
      />

      <div role="note" className="flex items-start gap-3 bg-marigold-50 border border-marigold-300 rounded-lg p-3 max-w-3xl">
        <AlertTriangle className="w-4 h-4 text-marigold-800 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-marigold-900">
          Preview only: these settings are not yet stored on the server, so changes here do not affect the live site.
        </p>
      </div>

      <div className="space-y-6 max-w-3xl">
        <GeneralSettingsCard />
        <CommissionSettingsCard />
        <MaintenanceSettingsCard />
      </div>
    </div>
  )
}
