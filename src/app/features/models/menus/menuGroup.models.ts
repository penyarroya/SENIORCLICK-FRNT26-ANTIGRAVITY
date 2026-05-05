import { MenuItem } from "./menuItem.models";

export interface MenuGroup {
  label: string;
  icon: string;
  hideLabel?: boolean;
  roles?: string[];
  items: MenuItem[];
}
