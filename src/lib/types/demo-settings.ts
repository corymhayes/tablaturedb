export type DemoInstrument = {
	id: string;
	name: string;
	isDefault: boolean;
};

export type DemoTuning = {
	id: string;
	instrumentId: string;
	name: string;
	notes: string;
	isDefault: boolean;
};

export type DemoSettingsState = {
	currentEmail: string;
	instruments: DemoInstrument[];
	tunings: DemoTuning[];
};

export const DEMO_SETTINGS_CONTEXT = "demo-settings";
