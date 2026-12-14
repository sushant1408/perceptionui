import type { ComponentType } from "react";
import AutocompleteAsync from "@/registry/perception/examples/autocomplete-async";
import AutocompleteAutoHighlight from "@/registry/perception/examples/autocomplete-auto-highlight";
import AutocompleteDemo from "@/registry/perception/examples/autocomplete-demo";
import AutocompleteGrouped from "@/registry/perception/examples/autocomplete-grouped";
import AutocompleteInline from "@/registry/perception/examples/autocomplete-inline";
import AutocompleteLimit from "@/registry/perception/examples/autocomplete-limit";
import BadgeDemo from "@/registry/perception/examples/badge-demo";
import BadgeVariants from "@/registry/perception/examples/badge-variants";
import BadgeWithIcon from "@/registry/perception/examples/badge-with-icon";
import ButtonAsLink from "@/registry/perception/examples/button-as-link";
import ButtonDemo from "@/registry/perception/examples/button-demo";
import ButtonGroupDemo from "@/registry/perception/examples/button-group-demo";
import ButtonGroupDropdown from "@/registry/perception/examples/button-group-dropdown";
import ButtonGroupInput from "@/registry/perception/examples/button-group-input";
import ButtonGroupInputGroup from "@/registry/perception/examples/button-group-input-group";
import ButtonGroupNested from "@/registry/perception/examples/button-group-nested";
import ButtonGroupOrientation from "@/registry/perception/examples/button-group-orientation";
import ButtonGroupPagination from "@/registry/perception/examples/button-group-pagination";
import ButtonGroupPopover from "@/registry/perception/examples/button-group-popover";
import ButtonGroupSelect from "@/registry/perception/examples/button-group-select";
import ButtonGroupSeparator from "@/registry/perception/examples/button-group-separator";
import ButtonGroupSizes from "@/registry/perception/examples/button-group-sizes";
import ButtonGroupSplit from "@/registry/perception/examples/button-group-split";
import ButtonIcon from "@/registry/perception/examples/button-icon";
import ButtonRounded from "@/registry/perception/examples/button-rounded";
import ButtonSizes from "@/registry/perception/examples/button-sizes";
import ButtonSpinner from "@/registry/perception/examples/button-spinner";
import ButtonVariants from "@/registry/perception/examples/button-variants";
import ButtonWithIcon from "@/registry/perception/examples/button-with-icon";
import CheckboxBasic from "@/registry/perception/examples/checkbox-basic";
import CheckboxCard from "@/registry/perception/examples/checkbox-card";
import CheckboxDemo from "@/registry/perception/examples/checkbox-demo";
import CheckboxDescription from "@/registry/perception/examples/checkbox-description";
import CheckboxDisabled from "@/registry/perception/examples/checkbox-disabled";
import CheckboxGroupList from "@/registry/perception/examples/checkbox-group-list";
import CheckboxInvalid from "@/registry/perception/examples/checkbox-invalid";
import CheckboxSelectAll from "@/registry/perception/examples/checkbox-select-all";
import ComboboxAutoHighlight from "@/registry/perception/examples/combobox-auto-highlight";
import ComboboxClear from "@/registry/perception/examples/combobox-clear";
import ComboboxCustomItems from "@/registry/perception/examples/combobox-custom-items";
import ComboboxDemo from "@/registry/perception/examples/combobox-demo";
import ComboboxDisabled from "@/registry/perception/examples/combobox-disabled";
import ComboboxGroups from "@/registry/perception/examples/combobox-groups";
import ComboboxInputGroup from "@/registry/perception/examples/combobox-input-group";
import ComboboxInvalid from "@/registry/perception/examples/combobox-invalid";
import ComboboxMultiple from "@/registry/perception/examples/combobox-multiple";
import ComboboxPopup from "@/registry/perception/examples/combobox-popup";
import DialogControlled from "@/registry/perception/examples/dialog-controlled";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import DialogDestructive from "@/registry/perception/examples/dialog-destructive";
import DialogNested from "@/registry/perception/examples/dialog-nested";
import DialogScroll from "@/registry/perception/examples/dialog-scroll";
import DropdownMenuAccount from "@/registry/perception/examples/dropdown-menu-account";
import DropdownMenuCheckboxes from "@/registry/perception/examples/dropdown-menu-checkboxes";
import DropdownMenuCheckboxesIcons from "@/registry/perception/examples/dropdown-menu-checkboxes-icons";
import DropdownMenuComplex from "@/registry/perception/examples/dropdown-menu-complex";
import DropdownMenuDemo from "@/registry/perception/examples/dropdown-menu-demo";
import DropdownMenuDestructive from "@/registry/perception/examples/dropdown-menu-destructive";
import DropdownMenuIcons from "@/registry/perception/examples/dropdown-menu-icons";
import DropdownMenuRadioGroup from "@/registry/perception/examples/dropdown-menu-radio-group";
import DropdownMenuRadioIcons from "@/registry/perception/examples/dropdown-menu-radio-icons";
import DropdownMenuShortcuts from "@/registry/perception/examples/dropdown-menu-shortcuts";
import DropdownMenuSubmenu from "@/registry/perception/examples/dropdown-menu-submenu";
import FieldCheckbox from "@/registry/perception/examples/field-checkbox";
import FieldChoiceCard from "@/registry/perception/examples/field-choice-card";
import FieldCombobox from "@/registry/perception/examples/field-combobox";
import FieldDemo from "@/registry/perception/examples/field-demo";
import FieldDisabled from "@/registry/perception/examples/field-disabled";
import FieldDropdown from "@/registry/perception/examples/field-dropdown";
import FieldFieldset from "@/registry/perception/examples/field-fieldset";
import FieldGroup from "@/registry/perception/examples/field-group";
import FieldInput from "@/registry/perception/examples/field-input";
import FieldPopover from "@/registry/perception/examples/field-popover";
import FieldRadio from "@/registry/perception/examples/field-radio";
import FieldResponsive from "@/registry/perception/examples/field-responsive";
import FieldSelect from "@/registry/perception/examples/field-select";
import FieldSlider from "@/registry/perception/examples/field-slider";
import FieldSwitch from "@/registry/perception/examples/field-switch";
import FieldTextarea from "@/registry/perception/examples/field-textarea";
import FieldValidation from "@/registry/perception/examples/field-validation";
import InputBadge from "@/registry/perception/examples/input-badge";
import InputBasic from "@/registry/perception/examples/input-basic";
import InputButtonGroup from "@/registry/perception/examples/input-button-group";
import InputDemo from "@/registry/perception/examples/input-demo";
import InputDisabled from "@/registry/perception/examples/input-disabled";
import InputField from "@/registry/perception/examples/input-field";
import InputFieldGroup from "@/registry/perception/examples/input-field-group";
import InputFile from "@/registry/perception/examples/input-file";
import InputGrid from "@/registry/perception/examples/input-grid";
import InputGroupAlign from "@/registry/perception/examples/input-group-align";
import InputGroupButton from "@/registry/perception/examples/input-group-button";
import InputGroupCode from "@/registry/perception/examples/input-group-code";
import InputGroupDemo from "@/registry/perception/examples/input-group-demo";
import InputGroupDropdown from "@/registry/perception/examples/input-group-dropdown";
import InputGroupIcon from "@/registry/perception/examples/input-group-icon";
import InputGroupKbd from "@/registry/perception/examples/input-group-kbd";
import InputGroupPassword from "@/registry/perception/examples/input-group-password";
import InputGroupSpinner from "@/registry/perception/examples/input-group-spinner";
import InputGroupText from "@/registry/perception/examples/input-group-text";
import InputGroupTextarea from "@/registry/perception/examples/input-group-textarea";
import InputGroupTooltip from "@/registry/perception/examples/input-group-tooltip";
import InputInline from "@/registry/perception/examples/input-inline";
import InputInvalid from "@/registry/perception/examples/input-invalid";
import InputOtpAlphanumeric from "@/registry/perception/examples/input-otp-alphanumeric";
import InputOtpControlled from "@/registry/perception/examples/input-otp-controlled";
import InputOtpDemo from "@/registry/perception/examples/input-otp-demo";
import InputOtpDisabled from "@/registry/perception/examples/input-otp-disabled";
import InputOtpForm from "@/registry/perception/examples/input-otp-form";
import InputOtpFourDigits from "@/registry/perception/examples/input-otp-four-digits";
import InputOtpInvalid from "@/registry/perception/examples/input-otp-invalid";
import InputOtpPattern from "@/registry/perception/examples/input-otp-pattern";
import InputOtpSeparator from "@/registry/perception/examples/input-otp-separator";
import InputRequired from "@/registry/perception/examples/input-required";
import KbdDemo from "@/registry/perception/examples/kbd-demo";
import KbdGroup from "@/registry/perception/examples/kbd-group";
import LabelDemo from "@/registry/perception/examples/label-demo";
import LabelField from "@/registry/perception/examples/label-field";
import NumberFieldCurrency from "@/registry/perception/examples/number-field-currency";
import NumberFieldDemo from "@/registry/perception/examples/number-field-demo";
import NumberFieldDisabled from "@/registry/perception/examples/number-field-disabled";
import NumberFieldInvalid from "@/registry/perception/examples/number-field-invalid";
import NumberFieldMinMax from "@/registry/perception/examples/number-field-min-max";
import NumberFieldPercent from "@/registry/perception/examples/number-field-percent";
import NumberFieldScrub from "@/registry/perception/examples/number-field-scrub";
import PopoverAlign from "@/registry/perception/examples/popover-align";
import PopoverDemo from "@/registry/perception/examples/popover-demo";
import PopoverForm from "@/registry/perception/examples/popover-form";
import RadioGroupCard from "@/registry/perception/examples/radio-group-card";
import RadioGroupDemo from "@/registry/perception/examples/radio-group-demo";
import RadioGroupDescription from "@/registry/perception/examples/radio-group-description";
import RadioGroupDisabled from "@/registry/perception/examples/radio-group-disabled";
import RadioGroupFieldset from "@/registry/perception/examples/radio-group-fieldset";
import RadioGroupInvalid from "@/registry/perception/examples/radio-group-invalid";
import SelectAlignItem from "@/registry/perception/examples/select-align-item";
import SelectDemo from "@/registry/perception/examples/select-demo";
import SelectDisabled from "@/registry/perception/examples/select-disabled";
import SelectGroups from "@/registry/perception/examples/select-groups";
import SelectInvalid from "@/registry/perception/examples/select-invalid";
import SelectScrollable from "@/registry/perception/examples/select-scrollable";
import SliderControlled from "@/registry/perception/examples/slider-controlled";
import SliderDemo from "@/registry/perception/examples/slider-demo";
import SliderDisabled from "@/registry/perception/examples/slider-disabled";
import SliderMultiple from "@/registry/perception/examples/slider-multiple";
import SliderRange from "@/registry/perception/examples/slider-range";
import SliderVertical from "@/registry/perception/examples/slider-vertical";
import SpinnerButton from "@/registry/perception/examples/spinner-button";
import SpinnerDemo from "@/registry/perception/examples/spinner-demo";
import SpinnerSizes from "@/registry/perception/examples/spinner-sizes";
import SwitchCard from "@/registry/perception/examples/switch-card";
import SwitchDemo from "@/registry/perception/examples/switch-demo";
import SwitchDescription from "@/registry/perception/examples/switch-description";
import SwitchDisabled from "@/registry/perception/examples/switch-disabled";
import SwitchInvalid from "@/registry/perception/examples/switch-invalid";
import SwitchSizes from "@/registry/perception/examples/switch-sizes";
import TextareaButton from "@/registry/perception/examples/textarea-button";
import TextareaCounter from "@/registry/perception/examples/textarea-counter";
import TextareaDemo from "@/registry/perception/examples/textarea-demo";
import TextareaDisabled from "@/registry/perception/examples/textarea-disabled";
import TextareaField from "@/registry/perception/examples/textarea-field";
import TextareaInvalid from "@/registry/perception/examples/textarea-invalid";
import TextareaSubmit from "@/registry/perception/examples/textarea-submit";
import ToggleDemo from "@/registry/perception/examples/toggle-demo";
import ToggleDisabled from "@/registry/perception/examples/toggle-disabled";
import ToggleGroupCustom from "@/registry/perception/examples/toggle-group-custom";
import ToggleGroupDemo from "@/registry/perception/examples/toggle-group-demo";
import ToggleGroupDisabled from "@/registry/perception/examples/toggle-group-disabled";
import ToggleGroupOutline from "@/registry/perception/examples/toggle-group-outline";
import ToggleGroupSizes from "@/registry/perception/examples/toggle-group-sizes";
import ToggleGroupSpacing from "@/registry/perception/examples/toggle-group-spacing";
import ToggleGroupVertical from "@/registry/perception/examples/toggle-group-vertical";
import ToggleOutline from "@/registry/perception/examples/toggle-outline";
import ToggleSizes from "@/registry/perception/examples/toggle-sizes";
import ToggleWithText from "@/registry/perception/examples/toggle-with-text";
import TooltipDemo from "@/registry/perception/examples/tooltip-demo";
import TooltipDisabled from "@/registry/perception/examples/tooltip-disabled";
import TooltipShortcut from "@/registry/perception/examples/tooltip-shortcut";
import TooltipSide from "@/registry/perception/examples/tooltip-side";

/** Every `registry:example` item, by name, so docs pages can render one by naming it. */
export const registryIndex: Record<string, ComponentType> = {
  "autocomplete-async": AutocompleteAsync,
  "autocomplete-auto-highlight": AutocompleteAutoHighlight,
  "autocomplete-demo": AutocompleteDemo,
  "autocomplete-grouped": AutocompleteGrouped,
  "autocomplete-inline": AutocompleteInline,
  "autocomplete-limit": AutocompleteLimit,
  "badge-demo": BadgeDemo,
  "badge-variants": BadgeVariants,
  "badge-with-icon": BadgeWithIcon,
  "button-as-link": ButtonAsLink,
  "button-demo": ButtonDemo,
  "button-group-demo": ButtonGroupDemo,
  "button-group-dropdown": ButtonGroupDropdown,
  "button-group-input": ButtonGroupInput,
  "button-group-input-group": ButtonGroupInputGroup,
  "button-group-nested": ButtonGroupNested,
  "button-group-orientation": ButtonGroupOrientation,
  "button-group-pagination": ButtonGroupPagination,
  "button-group-popover": ButtonGroupPopover,
  "button-group-select": ButtonGroupSelect,
  "button-group-separator": ButtonGroupSeparator,
  "button-group-sizes": ButtonGroupSizes,
  "button-group-split": ButtonGroupSplit,
  "button-icon": ButtonIcon,
  "button-rounded": ButtonRounded,
  "button-sizes": ButtonSizes,
  "button-spinner": ButtonSpinner,
  "button-variants": ButtonVariants,
  "button-with-icon": ButtonWithIcon,
  "checkbox-basic": CheckboxBasic,
  "checkbox-card": CheckboxCard,
  "checkbox-demo": CheckboxDemo,
  "checkbox-description": CheckboxDescription,
  "checkbox-disabled": CheckboxDisabled,
  "checkbox-group-list": CheckboxGroupList,
  "checkbox-invalid": CheckboxInvalid,
  "checkbox-select-all": CheckboxSelectAll,
  "combobox-auto-highlight": ComboboxAutoHighlight,
  "combobox-clear": ComboboxClear,
  "combobox-custom-items": ComboboxCustomItems,
  "combobox-demo": ComboboxDemo,
  "combobox-disabled": ComboboxDisabled,
  "combobox-groups": ComboboxGroups,
  "combobox-input-group": ComboboxInputGroup,
  "combobox-invalid": ComboboxInvalid,
  "combobox-multiple": ComboboxMultiple,
  "combobox-popup": ComboboxPopup,
  "dialog-controlled": DialogControlled,
  "dialog-demo": DialogDemo,
  "dialog-destructive": DialogDestructive,
  "dialog-nested": DialogNested,
  "dialog-scroll": DialogScroll,
  "dropdown-menu-account": DropdownMenuAccount,
  "dropdown-menu-checkboxes": DropdownMenuCheckboxes,
  "dropdown-menu-checkboxes-icons": DropdownMenuCheckboxesIcons,
  "dropdown-menu-complex": DropdownMenuComplex,
  "dropdown-menu-demo": DropdownMenuDemo,
  "dropdown-menu-destructive": DropdownMenuDestructive,
  "dropdown-menu-icons": DropdownMenuIcons,
  "dropdown-menu-radio-group": DropdownMenuRadioGroup,
  "dropdown-menu-radio-icons": DropdownMenuRadioIcons,
  "dropdown-menu-shortcuts": DropdownMenuShortcuts,
  "dropdown-menu-submenu": DropdownMenuSubmenu,
  "field-checkbox": FieldCheckbox,
  "field-choice-card": FieldChoiceCard,
  "field-combobox": FieldCombobox,
  "field-demo": FieldDemo,
  "field-disabled": FieldDisabled,
  "field-dropdown": FieldDropdown,
  "field-fieldset": FieldFieldset,
  "field-group": FieldGroup,
  "field-input": FieldInput,
  "field-popover": FieldPopover,
  "field-radio": FieldRadio,
  "field-responsive": FieldResponsive,
  "field-select": FieldSelect,
  "field-slider": FieldSlider,
  "field-switch": FieldSwitch,
  "field-textarea": FieldTextarea,
  "field-validation": FieldValidation,
  "input-badge": InputBadge,
  "input-basic": InputBasic,
  "input-button-group": InputButtonGroup,
  "input-demo": InputDemo,
  "input-disabled": InputDisabled,
  "input-field": InputField,
  "input-field-group": InputFieldGroup,
  "input-file": InputFile,
  "input-grid": InputGrid,
  "input-group-align": InputGroupAlign,
  "input-group-button": InputGroupButton,
  "input-group-code": InputGroupCode,
  "input-group-demo": InputGroupDemo,
  "input-group-dropdown": InputGroupDropdown,
  "input-group-icon": InputGroupIcon,
  "input-group-kbd": InputGroupKbd,
  "input-group-password": InputGroupPassword,
  "input-group-spinner": InputGroupSpinner,
  "input-group-text": InputGroupText,
  "input-group-textarea": InputGroupTextarea,
  "input-group-tooltip": InputGroupTooltip,
  "input-inline": InputInline,
  "input-invalid": InputInvalid,
  "input-otp-alphanumeric": InputOtpAlphanumeric,
  "input-otp-controlled": InputOtpControlled,
  "input-otp-demo": InputOtpDemo,
  "input-otp-disabled": InputOtpDisabled,
  "input-otp-form": InputOtpForm,
  "input-otp-four-digits": InputOtpFourDigits,
  "input-otp-invalid": InputOtpInvalid,
  "input-otp-pattern": InputOtpPattern,
  "input-otp-separator": InputOtpSeparator,
  "input-required": InputRequired,
  "kbd-demo": KbdDemo,
  "kbd-group": KbdGroup,
  "label-demo": LabelDemo,
  "label-field": LabelField,
  "number-field-currency": NumberFieldCurrency,
  "number-field-demo": NumberFieldDemo,
  "number-field-disabled": NumberFieldDisabled,
  "number-field-invalid": NumberFieldInvalid,
  "number-field-min-max": NumberFieldMinMax,
  "number-field-percent": NumberFieldPercent,
  "number-field-scrub": NumberFieldScrub,
  "popover-align": PopoverAlign,
  "popover-demo": PopoverDemo,
  "popover-form": PopoverForm,
  "radio-group-card": RadioGroupCard,
  "radio-group-demo": RadioGroupDemo,
  "radio-group-description": RadioGroupDescription,
  "radio-group-disabled": RadioGroupDisabled,
  "radio-group-fieldset": RadioGroupFieldset,
  "radio-group-invalid": RadioGroupInvalid,
  "select-align-item": SelectAlignItem,
  "select-demo": SelectDemo,
  "select-disabled": SelectDisabled,
  "select-groups": SelectGroups,
  "select-invalid": SelectInvalid,
  "select-scrollable": SelectScrollable,
  "slider-controlled": SliderControlled,
  "slider-demo": SliderDemo,
  "slider-disabled": SliderDisabled,
  "slider-multiple": SliderMultiple,
  "slider-range": SliderRange,
  "slider-vertical": SliderVertical,
  "spinner-button": SpinnerButton,
  "spinner-demo": SpinnerDemo,
  "spinner-sizes": SpinnerSizes,
  "switch-card": SwitchCard,
  "switch-demo": SwitchDemo,
  "switch-description": SwitchDescription,
  "switch-disabled": SwitchDisabled,
  "switch-invalid": SwitchInvalid,
  "switch-sizes": SwitchSizes,
  "textarea-button": TextareaButton,
  "textarea-counter": TextareaCounter,
  "textarea-demo": TextareaDemo,
  "textarea-disabled": TextareaDisabled,
  "textarea-field": TextareaField,
  "textarea-invalid": TextareaInvalid,
  "textarea-submit": TextareaSubmit,
  "toggle-demo": ToggleDemo,
  "toggle-disabled": ToggleDisabled,
  "toggle-group-custom": ToggleGroupCustom,
  "toggle-group-demo": ToggleGroupDemo,
  "toggle-group-disabled": ToggleGroupDisabled,
  "toggle-group-outline": ToggleGroupOutline,
  "toggle-group-sizes": ToggleGroupSizes,
  "toggle-group-spacing": ToggleGroupSpacing,
  "toggle-group-vertical": ToggleGroupVertical,
  "toggle-outline": ToggleOutline,
  "toggle-sizes": ToggleSizes,
  "toggle-with-text": ToggleWithText,
  "tooltip-demo": TooltipDemo,
  "tooltip-disabled": TooltipDisabled,
  "tooltip-shortcut": TooltipShortcut,
  "tooltip-side": TooltipSide,
};
