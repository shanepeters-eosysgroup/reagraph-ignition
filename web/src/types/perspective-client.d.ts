/**
 * Ambient type declarations for @inductiveautomation/perspective-client.
 *
 * The real perspective-client is loaded by Ignition at runtime as a global
 * (window.PerspectiveClient). We declare only the surface area we actually
 * use so TypeScript is happy without needing IA's authenticated Nexus registry.
 */
declare module "@inductiveautomation/perspective-client" {

  import * as React from "react";

  // -------------------------------------------------------------------------
  // StyleObject — passed through from Perspective's style system
  // -------------------------------------------------------------------------
  export interface StyleObject {
    [key: string]: any;
  }

  // -------------------------------------------------------------------------
  // SizeObject — default component size in the Designer
  // -------------------------------------------------------------------------
  export interface SizeObject {
    width: number;
    height: number;
  }

  // -------------------------------------------------------------------------
  // PropertyTree — how Perspective passes configured props to a component
  // -------------------------------------------------------------------------
  export class PropertyTree {
    readString(key: string, defaultValue?: string): string;
    readBoolean(key: string, defaultValue?: boolean): boolean;
    readNumber(key: string, defaultValue?: number): number;
    readArray(key: string, defaultValue?: any[]): any[];
    readObject(key: string, defaultValue?: object): object;
    read(key: string, defaultValue?: any): any;
  }

  // -------------------------------------------------------------------------
  // ComponentEvents — fires named events back into Perspective
  // -------------------------------------------------------------------------
  export interface ComponentEvents {
    fireComponentEvent(eventName: string, eventObject: Record<string, any>): void;
  }

  // -------------------------------------------------------------------------
  // EmitOptions / emit function
  // -------------------------------------------------------------------------
  export interface EmitOptions {
    classes?: string[];
    [key: string]: any;
  }

  // -------------------------------------------------------------------------
  // ComponentStore — gives access to the prop store for writing back values
  // -------------------------------------------------------------------------
  export interface ComponentStore {
    props: {
      write(key: string, value: any): void;
    };
  }

  // -------------------------------------------------------------------------
  // ComponentProps<T> — the full props shape passed to every Perspective component
  // -------------------------------------------------------------------------
  export interface ComponentProps<T = {}> {
    /** The component's configured property values, already reduced via getPropsReducer */
    props: T;
    /** Spread onto the root DOM element to satisfy Perspective's layout/quality overlay system */
    emit: (options?: EmitOptions) => Record<string, any>;
    /** True in client/preview scope, false in designer scope */
    eventsEnabled: boolean;
    /** Fire named events back to Perspective */
    componentEvents: ComponentEvents;
    /** Read/write access to the component's prop store */
    store: ComponentStore;
  }

  // -------------------------------------------------------------------------
  // Component<P> — base class for all Perspective React components
  // -------------------------------------------------------------------------
  export class Component<P extends ComponentProps<any>> extends React.Component<P> {}

  // -------------------------------------------------------------------------
  // PComponent — the type used by ComponentMeta.getViewComponent()
  // -------------------------------------------------------------------------
  export type PComponent = typeof Component | React.ComponentType<any>;

  // -------------------------------------------------------------------------
  // ComponentMeta — describes a component type to Perspective
  // -------------------------------------------------------------------------
  export interface ComponentMeta {
    getComponentType(): string;
    getViewComponent(): PComponent;
    getDefaultSize(): SizeObject;
    getPropsReducer(tree: PropertyTree): any;
  }

  // -------------------------------------------------------------------------
  // ComponentRegistry — registers ComponentMeta instances at bundle load time
  // -------------------------------------------------------------------------
  export namespace ComponentRegistry {
    function register(meta: ComponentMeta): void;
  }
}
