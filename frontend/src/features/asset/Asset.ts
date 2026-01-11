export interface BaseAsset {
  id: number;
  name: string;
  description?: string;
  apartmentId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoomAsset {
  id: number;
  asset: BaseAsset;
  quantity: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBaseAssetPayload {
  name: string;
  description?: string;
  apartmentId: number;
}

export interface UpdateBaseAssetPayload {
  name: string;
  description?: string;
}

export interface AddAssetToRoomPayload {
  assetId: number;
  quantity: number;
  note?: string;
}

export interface AddBulkAssetToRoomPayload {
  assets: {
    assetId: number;
    quantity: number;
    note?: string;
  }[];
}

export interface UpdateRoomAssetPayload {
  quantity: number;
  note?: string;
}

export interface UpdateBulkRoomAssetPayload {
  assets: {
    id: number;
    quantity: number;
    note?: string;
  }[];
}

export interface AssetSummaryItem {
  roomAssetId: number;
  assetId: number;
  name: string;
  quantity: number;
}

export interface RoomAssetSummary {
  roomId: number;
  roomName: string;
  roomAssets: AssetSummaryItem[];
}
