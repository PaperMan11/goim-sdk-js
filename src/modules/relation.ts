// 好友 / 黑名单（RelMgr）：服务端权威，纯 HTTP；本地缓存只读请用 goim.local

import { type FriendRequest } from '../protocol/notification';
import {
  type BlackInfo,
  type FriendInfo,
  type FriendRelation,
  type RequestPagination,
} from '../types';
import { ModuleBase } from './base';

const DEFAULT_PAGINATION: RequestPagination = { pageNumber: 1, showNumber: 20 };

export interface FriendListResult {
  total: number;
  friends: FriendInfo[];
}

export interface FriendRequestListResult {
  total: number;
  requests: FriendRequest[];
}

export interface BlackListResult {
  total: number;
  blacks: BlackInfo[];
}

export class RelationModule extends ModuleBase {
  // ———— 好友 ————

  // 发起好友申请；fromUserID 默认当前登录用户
  addFriend(
    toUserID: string,
    reqMsg = '',
    ex = '',
    fromUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.AddFriend', [
      fromUserID,
      toUserID,
      reqMsg,
      ex,
    ]);
  }

  // 处理好友申请：handleResult 用 FriendApplicationResult（1 同意 / -1 拒绝）；
  // toUserID 默认当前登录用户（即被申请方）
  addFriendResponse(
    fromUserID: string,
    handleResult: number,
    handleMsg = '',
    toUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.AddFriendResponse', [
      fromUserID,
      toUserID,
      handleMsg,
      handleResult,
    ]);
  }

  deleteFriend(
    friendUserID: string,
    ownerUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.DeleteFriend', [ownerUserID, friendUserID]);
  }

  // 好友分页列表（服务端字段 friendsInfo）
  async getFriendList(
    userID = this.goim.requireUserID(),
    pagination: RequestPagination = DEFAULT_PAGINATION,
  ): Promise<FriendListResult> {
    const [total, friends] = await this.goim.call<
      [number, FriendInfo[] | null]
    >('RelMgr.GetFriendList', [userID, pagination]);
    return { total, friends: friends ?? [] };
  }

  // 别人申请加我为好友的列表；handleResults 为空表示不过滤
  async getFriendApplyList(
    userID = this.goim.requireUserID(),
    pagination: RequestPagination = DEFAULT_PAGINATION,
    handleResults: number[] = [],
  ): Promise<FriendRequestListResult> {
    const [total, requests] = await this.goim.call<
      [number, FriendRequest[] | null]
    >('RelMgr.GetFriendApplyList', [userID, pagination, handleResults]);
    return { total, requests: requests ?? [] };
  }

  // 我发出的好友申请列表
  async getSelfFriendApplyList(
    userID = this.goim.requireUserID(),
    pagination: RequestPagination = DEFAULT_PAGINATION,
    handleResults: number[] = [],
  ): Promise<FriendRequestListResult> {
    const [total, requests] = await this.goim.call<
      [number, FriendRequest[] | null]
    >('RelMgr.GetSelfFriendApplyList', [userID, pagination, handleResults]);
    return { total, requests: requests ?? [] };
  }

  setFriendRemark(
    friendUserID: string,
    remark: string,
    ownerUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.SetFriendRemark', [
      ownerUserID,
      friendUserID,
      remark,
    ]);
  }

  // 双方好友关系（inUser1Friends / inUser2Friends）
  isFriend(
    userID1: string,
    userID2 = this.goim.requireUserID(),
  ): Promise<FriendRelation> {
    return this.goim.call('RelMgr.IsFriend', [userID1, userID2]);
  }

  getFriendIDs(userID = this.goim.requireUserID()): Promise<string[]> {
    return this.goim.call('RelMgr.GetFriendIDs', [userID]);
  }

  importFriend(
    friendUserIDs: string[],
    ownerUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.ImportFriend', [
      ownerUserID,
      friendUserIDs,
    ]);
  }

  // ———— 黑名单 ————

  addBlack(
    blackUserID: string,
    ex = '',
    ownerUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.AddBlack', [ownerUserID, blackUserID, ex]);
  }

  removeBlack(
    blackUserID: string,
    ownerUserID = this.goim.requireUserID(),
  ): Promise<void> {
    return this.goim.call('RelMgr.RemoveBlack', [ownerUserID, blackUserID]);
  }

  async getBlackList(
    userID = this.goim.requireUserID(),
    pagination: RequestPagination = DEFAULT_PAGINATION,
  ): Promise<BlackListResult> {
    const [total, blacks] = await this.goim.call<[number, BlackInfo[] | null]>(
      'RelMgr.GetBlackList',
      [userID, pagination],
    );
    return { total, blacks: blacks ?? [] };
  }
}
