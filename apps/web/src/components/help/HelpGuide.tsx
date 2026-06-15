import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card'

const sections = [
  {
    title: 'Getting Started',
    items: [
      'Navigate to the "Create" tab to create your first digital passport.',
      'Fill in the required fields: Full Name, Passport Number, Date of Birth, and Nationality.',
      'Optionally upload a photo and add issue/expiry dates.',
    ],
  },
  {
    title: 'Managing Passports',
    items: [
      'All saved passports appear in the list under the "Passport Cards" tab.',
      'Use the search bar to find passports by name, number, or nationality.',
      'Check "Show expired only" to filter expired passports.',
      'Click View to see full details, Edit to modify, or Delete to remove.',
    ],
  },
  {
    title: 'Exporting',
    items: [
      'From the Passport Card view, download as PNG or PDF.',
      'Generate a QR code to share non-sensitive passport data.',
      'In Settings, export all data as a JSON backup file.',
    ],
  },
  {
    title: 'Data Safety',
    items: [
      'All data is stored locally in your browser. Nothing is sent to any server.',
      'Enable Auto-Backup in Settings to save backups every 5 minutes.',
      'Regularly export your data for safekeeping.',
      'Use Import Data to restore from a previous backup.',
    ],
  },
  {
    title: 'Photo Grid',
    items: [
      'The "Photo Grid" tab lets you create passport photo layouts.',
      'Select your country, paper size, and grid arrangement.',
      'Use AI tools for face detection, background removal, and compliance checks.',
      'Export the grid as PDF, PNG, or JPG for printing.',
    ],
  },
  {
    title: 'Camera Capture',
    items: [
      'Use your camera to take a passport photo directly.',
      'The AI will analyze compliance: face position, size, lighting, and more.',
      'Crop and enhance the photo before adding it to your grid.',
    ],
  },
]

export function HelpGuide() {
  return (
    <div className="px-4 py-6 max-w-3xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Help & User Guide</CardTitle>
          <CardDescription>Learn how to use Grid Passport Maker AI</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-md font-semibold text-gray-900 mb-2">{section.title}</h3>
              <ul className="space-y-1.5">
                {section.items.map((item, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Keyboard Shortcuts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-500">Ctrl+Shift+F</div>
            <div className="text-gray-700">Focus search</div>
            <div className="text-gray-500">Escape</div>
            <div className="text-gray-700">Close modal / Cancel</div>
            <div className="text-gray-500">Ctrl+S</div>
            <div className="text-gray-700">Save current form</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
