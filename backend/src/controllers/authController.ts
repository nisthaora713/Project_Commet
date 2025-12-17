import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req: Request, res: Response) => {
    try {
        const user = await User.findById((req.user as IUser)._id);

        if (user) {
            user.username = req.body.username || user.username;
            user.email = req.body.email || user.email;
            user.bio = req.body.bio || user.bio;
            if (req.body.publicProfile !== undefined) {
                user.publicProfile = req.body.publicProfile;
            }
            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                uniqueId: updatedUser.uniqueId,
                bio: updatedUser.bio,
                publicProfile: updatedUser.publicProfile,
                token: generateToken(updatedUser._id.toString()),
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get user by Unique ID
// @route   GET /api/users/:uniqueId
// @access  Private
export const getUserByUniqueId = async (req: Request, res: Response) => {
    try {
        const user = await User.findOne({ uniqueId: req.params.uniqueId }).select('-password');
        if (user) {
            if (!user.publicProfile) {
                // Check if the requester is the user themselves
                if ((req.user as IUser)._id.toString() !== user._id.toString()) {
                    return res.status(403).json({ message: 'This profile is private' });
                }
            }
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const registerUser = async (req: Request, res: Response) => {
    const { username, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            username,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                uniqueId: user.uniqueId,
                bio: user.bio || '',
                publicProfile: user.publicProfile !== undefined ? user.publicProfile : true,
                token: generateToken(user._id.toString()),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error: any) {
        console.error('Registration error:', error);

        // Handle MongoDB duplicate key errors (code 11000)
        if (error.code === 11000) {
            // Check which field caused the duplicate error
            if (error.keyPattern?.username) {
                return res.status(400).json({
                    message: 'This username is already taken. Please choose another one.'
                });
            }
            if (error.keyPattern?.email) {
                return res.status(400).json({
                    message: 'This email is already registered. Please log in or use a different email.'
                });
            }
            // Fallback for other duplicate key errors
            return res.status(400).json({
                message: 'An account with this information already exists.'
            });
        }

        // Generic error handler
        res.status(500).json({
            message: 'Registration failed. Please try again later.'
        });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.comparePassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                uniqueId: user.uniqueId,
                bio: user.bio || '',
                publicProfile: user.publicProfile !== undefined ? user.publicProfile : true,
                token: generateToken(user._id.toString()),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: Request, res: Response) => {
    try {
        const user = await User.findById((req.user as IUser)._id).select('-password');
        if (user) {
            // Ensure uniqueId exists (for legacy users)
            if (!user.uniqueId) {
                // The pre-save hook will generate it
                await user.save();
            }
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
