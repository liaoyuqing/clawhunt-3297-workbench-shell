export interface DemoOrg {
  id: string;
  label: string;
}

export const DEMO_ORGS: DemoOrg[] = [
  { id: 'org-demo-001', label: '演示组织 A' },
  { id: 'org-demo-002', label: '演示组织 B' },
];

export const DEFAULT_ORG_ID = DEMO_ORGS[0].id;
