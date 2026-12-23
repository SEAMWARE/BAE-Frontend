import type { Characteristic, ResourceStatusType, SoftwareResource, SoftwareSpecification, SoftwareSupportPackage, SoftwareSupportPackageRef, SoftwareSupportPackageSpecification } from 'src/app/models/tmf/software-catalog';
export type { ResourceStatusType, SoftwareResource, SoftwareSpecification, SoftwareSupportPackage, SoftwareSupportPackageRef, SoftwareSupportPackageSpecification };

export type SoftwareCharacteristic = Characteristic;

/**
 * A deploymentDefinition document. Its shape is owned by the published `deployment-definition`
 * JSON Schema (selected by `type`), not by this type: the form is generated from the schema, and a
 * new deployment type needs no change here.
 */
export interface SoftwareDeploymentDefinition {
  type: string;
  version: string;
  properties: Record<string, unknown>;
}

export const RESOURCE_STATUS_TYPES: ResourceStatusType[] = ['standby', 'alarm', 'available', 'reserved', 'unknown', 'suspended'];
