"use client";

import { useState, type FormEvent } from "react";
import styles from "@/public/css/configuration.module.css";
import { updateAccountConfig, updateUserPhotosAction } from "@/app/actions/UpdateUser";
import { prepareImage, validateImageFile, ImageError } from "@/libs/images/prepareImgs";

type Status = { type: "success" | "error"; message: string } | null;
type PhotoSlot = "profilePhoto" | "secondPhoto" | "thirdPhoto";

function StatusMessage({ status }: { status: Status }) {
    const tone = status ? (status.type === "error" ? styles.statusError : styles.statusSuccess) : "";
    return (
        <p role="status" aria-live="polite" className={`${styles.statusMsg} ${tone}`}>
            {status?.message}
        </p>
    );
}

interface FilePickerProps {
    id: string;
    file: File | null;
    onSelect: (file: File | null) => void;
    disabled?: boolean;
}

function FilePicker({ id, file, onSelect, disabled }: FilePickerProps) {
    return (
        <label htmlFor={id} className={`${styles.file} d_flex txtBlue txtCenter bgGold`} aria-disabled={disabled}>
            <svg aria-hidden="true" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13.5 3H12H8C6.34315 3 5 4.34315 5 6V18C5 19.6569 6.34315 21 8 21H11M13.5 3L19 8.625M13.5 3V7.625C13.5 8.17728 13.9477 8.625 14.5 8.625H19M19 8.625V11.8125" strokeLinejoin="round" strokeLinecap="round" />
                <path d="M17 15V18M17 21V18M17 18H14M17 18H20" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            <span className={styles.fileName}>{file ? file.name : "ADD FILE"}</span>
            <input
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={disabled}
                onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
            />
        </label>
    );
}

export default function ConfigurationForm() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [biography, setBiography] = useState("");
    const [loadingText, setLoadingText] = useState(false);
    const [textStatus, setTextStatus] = useState<Status>(null);

    const [mainImg, setMainImg] = useState<File | null>(null);
    const [secondImg, setSecondImg] = useState<File | null>(null);
    const [thirdImg, setThirdImg] = useState<File | null>(null);
    const [loadingImg, setLoadingImg] = useState(false);
    const [photoStatus, setPhotoStatus] = useState<Status>(null);
    const [pickerKey, setPickerKey] = useState(0); // remonta os inputs de arquivo depois de salvar
    const [currentPassword, setCurrentPassword] = useState("");

    const handleTextUpdate = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

       const changingEmail = email.trim() !== "";

        const variables = {
            username: username.trim() || undefined,
            email: email.trim() || undefined,
            biography: biography.trim() || undefined,
            currentPassword: changingEmail ? currentPassword : undefined,
        };

        if (!variables.username && !variables.email && !variables.biography) {
            setTextStatus({ type: "error", message: "Fill in at least one field." });
            return;
        }

        if (changingEmail && !currentPassword) {
            setTextStatus({ type: "error", message: "Enter your current password to change your e-mail." });
            return;
        }

        setLoadingText(true);
        setTextStatus(null);
        try {
            const result = await updateAccountConfig(variables);

            if (!result.success) {
                setTextStatus({ type: "error", message: result.error ?? "Could not update your details." });
                return;
            }

            setTextStatus({ type: "success", message: "Your details were updated." });
            setUsername("");
            setEmail("");
            setBiography("");
            setCurrentPassword("");
        } catch (error) {
            console.error("Erro ao atualizar:", error);
            setTextStatus({ type: "error", message: "Something went wrong. Please try again." });
        } finally {
            setLoadingText(false);
        }
    };

    const pickPhoto = (setter: (file: File | null) => void) => (file: File | null) => {
        if (file) {
            const problem = validateImageFile(file);
            if (problem) {
                setPhotoStatus({ type: "error", message: problem });
                return;
            }
        }
        setPhotoStatus(null);
        setter(file);
    };

    const handlePhotoUpdate = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const slots: Record<PhotoSlot, File | null> = {
            profilePhoto: mainImg,
            secondPhoto: secondImg,
            thirdPhoto: thirdImg,
        };
        const selected = Object.entries(slots).filter((entry): entry is [PhotoSlot, File] => entry[1] !== null);

        if (selected.length === 0) {
            setPhotoStatus({ type: "error", message: "Choose at least one photo." });
            return;
        }

        setLoadingImg(true);
        setPhotoStatus(null);
        try {
            const prepared = await Promise.all(
                selected.map(async ([slot, file]) => [slot, await prepareImage(file)] as const)
            );

            const result = await updateUserPhotosAction(Object.fromEntries(prepared));

            if (!result.success) {
                setPhotoStatus({ type: "error", message: result.error ?? "Could not update your photos." });
                return;
            }

            setPhotoStatus({ type: "success", message: "Your photos were updated." });
            setMainImg(null);
            setSecondImg(null);
            setThirdImg(null);
            setPickerKey((k) => k + 1);
        } catch (error) {
            console.error("Erro ao atualizar fotos:", error);
            setPhotoStatus({
                type: "error",
                message: error instanceof ImageError ? error.message : "Something went wrong. Please try again.",
            });
        } finally {
            setLoadingImg(false);
        }
    };

    return (
        <div className={`${styles.container} container`}>
            <div className={styles.panel_content}>
                {/* --- DADOS DA CONTA --- */}
                <form className={`${styles.content_card} p_relative w100`} onSubmit={handleTextUpdate}>
                    <div className={`${styles.card_header} d_flex`}>
                        <div className={`${styles.card_icon} d_flex`}>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                            </svg>
                        </div>
                        <h2 className={`${styles.card_title} txtWhite`}>User Config</h2>
                    </div>

                    <div className={`${styles.toggle_group} d_flex`}>
                        <div className={`${styles.toggle_item} d_flexComplet`}>
                            <div className={styles.toggle_info}>
                                <h4 id="username-label" className="txtWhite">Change username</h4>
                                <p id="username-hint">Change your username</p>
                            </div>
                            <div className={styles.form}>
                                <input
                                    className={`${styles.input} txtWhite w100`}
                                    placeholder="Type your new name"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    maxLength={30}
                                    autoComplete="off"
                                    disabled={loadingText}
                                    aria-labelledby="username-label"
                                    aria-describedby="username-hint"
                                />
                                <span className={`${styles.input_border} p_absolute`}></span>
                            </div>
                        </div>

                        <div className={`${styles.toggle_item} d_flexComplet`}>
                            <div className={styles.toggle_info}>
                                <h4 id="email-label" className="txtWhite">Change e-mail</h4>
                                <p id="email-hint">Change your e-mail</p>
                            </div>
                            <div className={styles.form}>
                                <input
                                    className={`${styles.input} txtWhite w100`}
                                    placeholder="Type your new e-mail"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="off"
                                    disabled={loadingText}
                                    aria-labelledby="email-label"
                                    aria-describedby="email-hint"
                                />
                                <span className={`${styles.input_border} p_absolute`}></span>
                            </div>
                        </div>

                        {email.trim() !== "" && (
                            <div className={`${styles.toggle_item} d_flexComplet`}>
                                <div className={styles.toggle_info}>
                                    <h4 id="current-password-label" className="txtWhite">Current password</h4>
                                    <p id="current-password-hint">Required to change your e-mail</p>
                                </div>
                                <div className={styles.form}>
                                    <input
                                        className={`${styles.input} txtWhite w100`}
                                        placeholder="Type your current password"
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                        disabled={loadingText}
                                        aria-labelledby="current-password-label"
                                        aria-describedby="current-password-hint"
                                    />
                                    <span className={`${styles.input_border} p_absolute`}></span>
                                </div>
                            </div>
                        )}

                        <div className={`${styles.toggle_item} d_flexComplet`}>
                            <div className={styles.toggle_info}>
                                <h4 id="bio-label" className="txtWhite">Change your bio</h4>
                                <p id="bio-hint">What&apos;s on your mind?</p>
                            </div>
                            <div className={`${styles.form} p_relative`}>
                                <input
                                    className={`${styles.input} txtWhite w100`}
                                    placeholder="Type your new biography"
                                    type="text"
                                    value={biography}
                                    onChange={(e) => setBiography(e.target.value)}
                                    maxLength={500}
                                    autoComplete="off"
                                    disabled={loadingText}
                                    aria-labelledby="bio-label"
                                    aria-describedby="bio-hint"
                                />
                                <span className={`${styles.input_border} p_absolute`}></span>
                            </div>
                        </div>
                    </div>

                    <span className={`${styles.warning} d_inlineBlock`}>* If a field is empty, the current value will be kept.</span>
                    <StatusMessage status={textStatus} />

                    <button
                        type="submit"
                        disabled={loadingText}
                        aria-busy={loadingText}
                        className={`${styles.changements} p_absolute txtBlue bgGold disabled:opacity-50 disabled:cursor-default`}
                    >
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />
                        </svg>
                        {loadingText ? " Saving..." : " Save changes"}
                    </button>
                </form>

                {/* --- FOTOS --- */}
                <form className={`${styles.content_card} p_relative`} onSubmit={handlePhotoUpdate}>
                    <div className={`${styles.card_header} d_flex`}>
                        <div className={`${styles.card_icon} d_flex`}>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                            </svg>
                        </div>
                        <h2 className={`${styles.card_title} txtWhite`}>User Photos</h2>
                    </div>

                    <div className={`${styles.toggle_group} d_flex`}>
                        <div className={`${styles.toggle_item} d_flexComplet`}>
                            <div className={styles.toggle_info}>
                                <h4 className="txtWhite">Main photo</h4>
                                <p>Pick your best photo</p>
                            </div>
                            <FilePicker key={`main-${pickerKey}`} id="mainImg" file={mainImg} onSelect={pickPhoto(setMainImg)} disabled={loadingImg} />
                        </div>

                        <div className={`${styles.profile_wp} d_flex`}>
                            <div className={`${styles.toggle_item} d_flexComplet w50`}>
                                <div className={styles.toggle_info}>
                                    <h4 className="txtWhite">Second photo</h4>
                                    <p>Pick the second one</p>
                                </div>
                                <FilePicker key={`second-${pickerKey}`} id="secondImg" file={secondImg} onSelect={pickPhoto(setSecondImg)} disabled={loadingImg} />
                            </div>

                            <div className={`${styles.toggle_item} d_flexComplet w50`}>
                                <div className={styles.toggle_info}>
                                    <h4 className="txtWhite">Third photo</h4>
                                    <p>Complementary photos</p>
                                </div>
                                <FilePicker key={`third-${pickerKey}`} id="thirdImg" file={thirdImg} onSelect={pickPhoto(setThirdImg)} disabled={loadingImg} />
                            </div>
                        </div>
                    </div>

                    <span className={`${styles.warning} d_inlineBlock`}>* Photos you don&apos;t pick will keep their current image.</span>
                    <StatusMessage status={photoStatus} />

                    <button
                        type="submit"
                        disabled={loadingImg}
                        aria-busy={loadingImg}
                        className={`${styles.changements} p_absolute txtBlue bgGold disabled:opacity-50 disabled:cursor-default`}
                    >
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />
                        </svg>
                        {loadingImg ? " Saving..." : " Save changes"}
                    </button>
                </form>
            </div>
        </div>
    );
}