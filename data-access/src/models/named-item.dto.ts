export interface NamedItemDto {
  id: number;
  name: string;
}

export function toNamedItemDto(item: NamedItemDto): NamedItemDto {
  return { id: item.id, name: item.name };
}
