import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import EditProfileModal from '@/components/settings/EditProfileModal';
import ChangePasswordModal from '@/components/settings/ChangePasswordModal';
import DeleteProfileModal from '@/components/settings/DeleteProfileModal';

interface ProfileSettingsProps {
   name: string;
   username: string;
   hasPassword: boolean | null;
}

interface SettingRowProps {
   title: string;
   description: string;
   children: React.ReactNode;
}

function SettingRow({ title, description, children }: SettingRowProps) {
   return (
      <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
         <div>
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
         </div>
         <div className="shrink-0">{children}</div>
      </div>
   );
}

function ProfileSettings({
   name,
   username,
   hasPassword,
}: ProfileSettingsProps) {
   const [editOpen, setEditOpen] = useState(false);
   const [passwordOpen, setPasswordOpen] = useState(false);
   const [deleteOpen, setDeleteOpen] = useState(false);

   const [signingOut, setSigningOut] = useState(false);

   const navigate = useNavigate();

   async function handleSignOut() {
      setSigningOut(true);
      await signOut();
      navigate('/sign-in');
   }

   return (
      <div className="mt-8">
         <section>
            <h2 className="text-xl">Profile settings</h2>
            <div className="mt-2 divide-y border-y">
               <SettingRow
                  title="Profile"
                  description="Change your name and username."
               >
                  <Button variant="outline" onClick={() => setEditOpen(true)}>
                     Edit profile
                  </Button>
               </SettingRow>

               {hasPassword && (
                  <SettingRow
                     title="Password"
                     description="Update the password you use to sign in."
                  >
                     <Button
                        variant="outline"
                        onClick={() => setPasswordOpen(true)}
                     >
                        Change password
                     </Button>
                  </SettingRow>
               )}

               <SettingRow
                  title="Sign out"
                  description="Sign out of Folio on this device."
               >
                  <Button
                     variant="outline"
                     onClick={handleSignOut}
                     disabled={signingOut}
                  >
                     {signingOut ? 'Signing out...' : 'Sign out'}
                  </Button>
               </SettingRow>
            </div>
         </section>

         <section className="mt-8">
            <h2 className="text-xl text-error">Danger zone</h2>
            <div className="mt-2 rounded-lg border dark:border-red-800 border-destructive px-4">
               <SettingRow
                  title="Delete profile"
                  description="Permanently delete your profile and the documents you uploaded. This cannot be undone."
               >
                  <Button
                     variant="destructive"
                     onClick={() => setDeleteOpen(true)}
                     className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                  >
                     Delete profile
                  </Button>
               </SettingRow>
            </div>
         </section>

         <EditProfileModal
            open={editOpen}
            onOpenChange={setEditOpen}
            initialName={name}
            initialUsername={username}
         />

         <ChangePasswordModal
            open={passwordOpen}
            onOpenChange={setPasswordOpen}
         />

         <DeleteProfileModal
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            hasPassword={hasPassword}
         />
      </div>
   );
}

export default ProfileSettings;
