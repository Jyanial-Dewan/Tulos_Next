"use client";

import React, { ReactNode, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import {
  logout,
  setToken,
  setUser,
  UserState,
  UserTokenState,
} from "@/store/slices/userSlice";
import { deleteData, loadData } from "@/utility/httpRequest";
import { endpoints } from "@/variables/variables";
import { setCartItem } from "@/store/slices/productSlice";

interface Props {
  children: ReactNode;
}

const Dropdown = ({ children }: Props) => {
  const dispatch = useAppDispatch();
  const { token, user } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (token.isLoggedIn) return;

    let cancelled = false;

    (async () => {
      const res = await loadData({ url: endpoints.User });

      if (!cancelled && res?.data?.isLoggedIn) {
        dispatch(setToken(res.data as UserTokenState));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, token.isLoggedIn]);

  useEffect(() => {
    if (!token.isLoggedIn || !token.user_id || user.user_id === token.user_id) {
      return;
    }

    let cancelled = false;

    (async () => {
      const res = await loadData({
        url: `${endpoints.User}/${token.user_id}`,
      });

      if (!cancelled && res?.data) {
        dispatch(setUser(res.data as UserState));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, token.isLoggedIn, token.user_id, user.user_id]);

  const profileImage =
    user.profile_image_thumbnail || user.profile_image_original;

  const handleLogout = async () => {
    await deleteData({ url: endpoints.Login, isToast: true });
    dispatch(logout());
    dispatch(setCartItem([]));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {token.isLoggedIn ? (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 py-2">
                {profileImage ? (
                  <Image
                    src={profileImage}
                    alt={user.username || "User"}
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600 text-sm font-semibold text-white">
                    {(user.username || "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold">
                    {user.username || "User"}
                  </span>
                  {user.email && (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  )}
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={handleLogout}
                variant="destructive"
                className="cursor-pointer"
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        ) : (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href={"/login"}>Login</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={"/register"}>Register</Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Dropdown;
